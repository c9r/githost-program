// The trial's setup with no model: node rehearse.ts <githost clone> <empty folder> [port]
// The runner's stand-in for `claude` (crates/githostd/tests/fake-claude.ts) starts and does nothing, and
// this script acts as the lead with its session's own token: it makes and starts a helper, which
// reads and writes the repository with no role of its own. Then collect.ts runs. It spends nothing.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const host = resolve(process.argv[2]!);
const top = resolve(process.argv[3]!);
const port = process.argv[4] ?? "8797";
const base = `http://127.0.0.1:${port}`;
const work = join(top, "run");
const claudeHome = join(top, "claude");
mkdirSync(claudeHome, { recursive: true });
// What running `claude` once on a login leaves: githostd trusts the agents' folder in it (trust.rs).
writeFileSync(join(claudeHome, ".claude.json"), "{}\n");
const fake = join(top, "claude-fake");
writeFileSync(
  fake,
  `#!/bin/sh\nCLAUDE_CONFIG_DIR="${claudeHome}" exec "${process.execPath}" "${join(host, "crates/githostd/tests/fake-claude.ts")}" "$@"\n`,
);
chmodSync(fake, 0o755);
const env = {
  ...process.env,
  TRIAL_CLAUDE: fake,
  // Where githostd marks the folder as trusted, and the stand-in looks: never the person's own.
  CLAUDE_CONFIG_DIR: claudeHome,
  // An agent's sandbox can't read ~/.gitconfig, and the runner's git would try to.
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  TRIAL_PASS_ENV: "GIT_CONFIG_GLOBAL,GIT_CONFIG_NOSYSTEM",
};

const setup: ChildProcess = spawn(process.execPath, [join(import.meta.dirname, "setup.ts"), host, work, "team", port], {
  env,
  stdio: ["ignore", "pipe", "inherit"],
});
const pause = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
async function http(method: string, path: string, token: string, body?: unknown): Promise<{ status: number; text: string }> {
  const r = await fetch(base + path, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: body === undefined ? null : JSON.stringify(body),
  });
  return { status: r.status, text: await r.text() };
}
const step = (what: string, r: { status: number; text: string }): void => {
  console.log(`${r.status < 300 && !r.text.includes('"isError":true') ? "ok  " : "FAIL"} ${what}: ${String(r.status)} ${r.text.slice(0, 400)}`);
};
const tool = (token: string, name: string, args: object): Promise<{ status: number; text: string }> =>
  http("POST", "/mcp", token, { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } });

interface Session {
  readonly id: string;
  readonly state: string;
  readonly ended_why: string | null;
}
/** The agent's newest session, once it's running. */
async function running(person: string, agent: string): Promise<Session> {
  let last: Session | undefined;
  for (let i = 0; i < 90; i++) {
    const r = await http("GET", `/api/v3/users/${agent}/sessions`, person);
    last = (JSON.parse(r.text) as { sessions: Session[] }).sessions[0];
    if (last !== undefined && last.state !== "starting") break;
    await pause(2000);
  }
  if (last?.state !== "running" && last?.state !== "asleep") throw new Error(`${agent} is ${last?.state ?? "not started"}: ${last?.ended_why ?? ""}`);
  console.log(`ok   ${agent} is ${last.state}`);
  return last;
}
/** What git in the session would be given: its own token. */
function tokenOf(session: string): string {
  const home = join(work, "githostd");
  const settings = JSON.parse(readFileSync(join(home, "sessions", session, "settings.json"), "utf8")) as { env: Record<string, string> };
  const socket = /--socket '?([^' ]+)/.exec(settings.env["GIT_CONFIG_VALUE_1"]!)![1]!;
  const answer = execFileSync(
    join(host, "target/release/githostd"),
    ["credential", "--socket", socket, "--session", settings.env["GITHOST_SESSION"]!, "get"],
    { input: `protocol=http\nhost=127.0.0.1:${port}\n\n`, encoding: "utf8" },
  );
  return /^password=(.+)$/m.exec(answer)![1]!;
}

try {
  await new Promise<void>((ready, fail) => {
    setup.on("exit", (c) => fail(new Error(`setup exited ${String(c)}`)));
    setup.stdout!.on("data", (d: Buffer) => {
      process.stdout.write(d);
      if (d.toString().includes("Ready (")) ready();
    });
  });
  const R = "/api/v3/repos/ines/tool-library";
  const person = readFileSync(join(work, "token"), "utf8");
  step("the person writes the issue", await http("POST", `${R}/issues`, person, { title: "Off the spreadsheets", body: "…", assignees: ["ines/robin"] }));
  step("the person starts the lead", await http("POST", "/api/v3/users/ines/robin/sessions", person, { goal: { repo: "ines/tool-library", number: 1 }, message: "Hello" }));
  const lead = await running(person, "ines/robin");
  const robin = tokenOf(lead.id);
  step("the lead says what it's on", await tool(robin, "status", { text: "Reading the spreadsheets", issue: "ines/tool-library#1", assuming: ["two weeks is 14 days"] }));
  step(
    "the lead makes and starts a helper",
    await tool(robin, "start_agent", {
      agent: "ines/helper",
      grant: { permissions: { contents: "write", issues: "write", pull_requests: "write", metadata: "read" }, repositories: ["ines/tool-library"], budget_usd: 5 },
      goal: { repo: "ines/tool-library", number: 1 },
      message: "The sheet, please",
    }),
  );
  const second = await running(person, "ines/helper");
  const helper = tokenOf(second.id);
  step("the helper reads the repository", await tool(helper, "read_file", { repo: "ines/tool-library", path: "README.md" }));
  step("the helper writes on a branch", await tool(helper, "commit_files", { repo: "ines/tool-library", branch: "sheet", from: "main", message: "A sheet", edits: [{ path: "sheet.txt", base: null, content: "x\n" }] }));
  step("the helper says what it's on", await tool(helper, "status", { text: "Making the sheet", issue: "ines/tool-library#1" }));
  step("the person comments", await http("POST", `${R}/issues/1/comments`, person, { body: "The sheet first, please." }));
  step("the lead sees both", await tool(robin, "statuses", {}));
  const listed = await http("GET", "/api/v3/user/agents", person);
  step("the person's list of agents", { ...listed, text: "" });
  for (const r of JSON.parse(listed.text) as { login: string; session: unknown; budget: unknown; creator: unknown }[])
    console.log(`     ${r.login}: ${JSON.stringify({ session: r.session, budget: r.budget, creator: r.creator })}`);
  for (const page of ["/", "/agents", "/agents/ines/robin", "/ines/tool-library/issues/1"]) {
    const r = await http("GET", page, person);
    console.log(`     page ${page}: ${String(r.status)}`);
  }
  process.stdout.write(execFileSync(process.execPath, [join(import.meta.dirname, "collect.ts"), work], { encoding: "utf8" }));
} finally {
  setup.kill("SIGTERM");
  await pause(5000);
  execFileSync(fake, ["reap"], { env, stdio: "inherit" });
}
