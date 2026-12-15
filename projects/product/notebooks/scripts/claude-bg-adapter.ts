#!/usr/bin/env node
// The commands githostd gives `claude` (--bg, --resume … --bg, stop, agents --json), done with the real
// Claude Code in `-p` mode, for a sandbox that can't reach Claude Code's own background daemon.
// What it can't show is the daemon itself. budget-served.ts uses it (back-budget, 2026-12-15).
//
// $CLAUDE_CONFIG_DIR/adapter.json: {"claude": the real program, "env": what its process gets}.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  appendFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const config = process.env.CLAUDE_CONFIG_DIR ?? "";
const rows = join(config, "adapter");
mkdirSync(rows, { recursive: true });

interface Row {
  id: string;
  sessionId: string;
  cwd: string;
  pid: number;
  state: string;
  startedAt: number;
}

const rowPath = (id: string): string => join(rows, id + ".json");
const write = (row: Row): void =>
  writeFileSync(rowPath(row.id), JSON.stringify(row));
const all = (): Row[] =>
  readdirSync(rows)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(join(rows, f), "utf8")) as Row);

const args = process.argv.slice(2);

/** Keeps one real session open, as the daemon would, and its row current. */
async function keep(id: string, sessionId: string, rest: string[]) {
  const { claude, env } = JSON.parse(
    readFileSync(join(config, "adapter.json"), "utf8"),
  ) as { claude: string; env: Record<string, string> };
  const { prompt, flags } = JSON.parse(rest[0] ?? "{}") as {
    prompt: string;
    flags: string[];
  };
  const child = spawn(
    claude,
    [
      "-p",
      "--input-format",
      "stream-json",
      "--output-format",
      "stream-json",
      "--verbose",
      "--debug-file",
      join(rows, id + ".debug"),
      ...flags,
    ],
    { env: { ...process.env, ...env }, stdio: ["pipe", "pipe", "pipe"] },
  );
  const row: Row = {
    id,
    sessionId,
    cwd: process.cwd(),
    pid: process.pid,
    state: prompt === "" ? "blocked" : "working",
    startedAt: Date.now(),
  };
  write(row);
  const log = (text: string): void =>
    appendFileSync(join(rows, id + ".log"), text);
  let rest_ = "";
  child.stdout.on("data", (chunk: Buffer) => {
    rest_ += chunk.toString();
    for (let at = rest_.indexOf("\n"); at >= 0; at = rest_.indexOf("\n")) {
      const line = rest_.slice(0, at);
      rest_ = rest_.slice(at + 1);
      log(line + "\n");
      if (line === "") continue;
      const type = (JSON.parse(line) as { type: string }).type;
      const state =
        type === "result" ? "blocked" : type === "assistant" ? "working" : "";
      if (state !== "" && state !== row.state) {
        row.state = state;
        write(row);
      }
    }
  });
  child.stderr.on("data", (chunk: Buffer) => log("stderr: " + String(chunk)));
  if (prompt !== "")
    child.stdin.write(
      JSON.stringify({
        type: "user",
        message: { role: "user", content: prompt },
      }) + "\n",
    );
  process.on("SIGTERM", () => child.kill("SIGTERM"));
  await new Promise((resolve) => child.on("close", resolve));
  write({ ...row, pid: 0, state: "stopped" });
}

if (args[0] === "keep") {
  await keep(args[1] ?? "", args[2] ?? "", args.slice(3));
} else if (args[0] === "agents") {
  console.log(JSON.stringify(all()));
} else if (args[0] === "stop") {
  const row = all().find((r) => r.id === args[1]);
  if (row !== undefined && row.pid > 0) {
    process.kill(row.pid, "SIGTERM");
    for (let i = 0; i < 100; i++) {
      if ((all().find((r) => r.id === row.id)?.pid ?? 0) === 0) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
} else if (args.includes("--bg")) {
  // githostd: `--bg <prompt> --session-id <uuid> --name <n> …`, or `--resume <uuid> --bg … [prompt]`.
  const resumes = args[0] === "--resume";
  const sessionId = resumes
    ? (args[1] ?? "")
    : (args[args.indexOf("--session-id") + 1] ?? randomUUID());
  const flags: string[] = resumes ? ["--resume", sessionId] : [];
  let prompt = "";
  const rest = resumes ? args.slice(3) : args.slice(1);
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i] ?? "";
    if (!a.startsWith("--")) prompt = a;
    else if (a === "--name") i++;
    else if (a === "--strict-mcp-config") flags.push(a);
    else if (a !== "--no-chrome") flags.push(a, rest[++i] ?? "");
  }
  const id = randomUUID().slice(0, 8);
  // Claude Code carries a session's flags over a resume; `-p` doesn't, so they're kept here.
  const kept = join(rows, sessionId + ".flags");
  if (resumes) {
    if (!flags.includes("--settings"))
      flags.push(...(JSON.parse(readFileSync(kept, "utf8")) as string[]));
  } else {
    const at = flags.indexOf("--session-id");
    writeFileSync(
      kept,
      JSON.stringify([...flags.slice(0, at), ...flags.slice(at + 2)]),
    );
  }
  const self = process.argv[1] ?? "";
  spawn(
    process.execPath,
    [self, "keep", id, sessionId, JSON.stringify({ prompt, flags })],
    { detached: true, stdio: "ignore" },
  ).unref();
  while (!all().some((r) => r.id === id))
    await new Promise((resolve) => setTimeout(resolve, 50));
  console.log(`backgrounded · ${id}`);
} else {
  console.error("adapter: " + args.join(" "));
  process.exit(2);
}
