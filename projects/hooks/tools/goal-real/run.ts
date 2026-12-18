// githost's plugin in a real Claude Code, at a turn's end: is it nudged once, does it rest when it's
// waiting, and is its goal still there after a compaction? Needs a signed-in Claude Code, so it runs
// outside the agents' sandbox.
//
//   node projects/hooks/tools/goal-real/run.ts <a clone of githost, on the branch to test> [scenario ...]
//
// githost is a stand-in on loopback (the clone's plugins/githost/test/stub.ts), so this shows what
// Claude Code does with the plugin, not what githost answers. Each scenario has a fresh folder under
// the system's temp folder and skips user settings. It prints one line of JSON per scenario; raw
// output stays in the folder it names first.
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [clone, ...wanted] = process.argv.slice(2);
if (clone === undefined) throw new Error("name a clone of githost");
const plugin = resolve(clone, "plugins/githost");
interface Stub {
  url: string;
  setSession(s: Record<string, unknown> | null): void;
  setTurnEnd(a: Record<string, unknown>): void;
  readonly ends: unknown[];
  close(): Promise<void>;
}
const { startStub } = (await import(
  pathToFileURL(join(plugin, "test/stub.ts")).href
)) as { startStub: () => Promise<Stub> };
const out = mkdtempSync(join(tmpdir(), "githost-goal-real-"));
const MODEL = process.env.MODEL ?? "opus";
const TIMEOUT_MS = 300_000;

interface Call {
  texts: string[];
  tools: string[];
  exit: number | null;
  stderr?: string;
}

/** One `claude -p` run with the plugin and the stand-in, read from its stream. */
async function claude(dir: string, label: string, url: string, args: string[]): Promise<Call> {
  const mcp = { mcpServers: { githost: { type: "http", url } } };
  const child = spawn(
    "claude",
    [
      ...args,
      ...["--model", MODEL, "--output-format", "stream-json", "--verbose"],
      ...["--setting-sources", "project,local", "--permission-mode", "acceptEdits"],
      ...["--allowedTools", "Read", "Write", "Edit", "Bash(git *)", "Bash(sleep *)"],
      ...["--strict-mcp-config", "--mcp-config", JSON.stringify(mcp)],
      ...["--plugin-dir", plugin, "--debug-file", join(dir, `${label}.debug.log`)],
    ],
    { cwd: dir, stdio: ["ignore", "pipe", "pipe"], timeout: TIMEOUT_MS },
  );
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (d: Buffer) => (stdout += d.toString()));
  child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
  const exit = await new Promise<number | null>((done, fail) => {
    child.on("error", fail);
    child.on("close", done);
  });
  writeFileSync(join(dir, `${label}.stream.jsonl`), stdout);
  const call: Call = { texts: [], tools: [], exit };
  for (const line of stdout.split("\n").filter((l) => l.startsWith("{"))) {
    const e = JSON.parse(line) as {
      type: string;
      message?: { content?: { type: string; text?: string; name?: string }[] };
    };
    if (e.type !== "assistant") continue;
    for (const c of e.message?.content ?? []) {
      if (c.type === "text") call.texts.push((c.text ?? "").slice(0, 300));
      if (c.type === "tool_use") call.tools.push(c.name ?? "");
    }
  }
  if (exit !== 0) call.stderr = stderr.slice(0, 600);
  return call;
}

const WORK = "notes.txt in this folder holds the word heron, committed with git";
const goal = (sentence: string) => ({ sentence, url: "", version: 1, state: "working" });
const session = (text: string, version: number) => ({
  id: "s1",
  started_at: "2026-12-18T00:00:00Z",
  started_by: "maya",
  goal: { text },
  goal_set_at: version === 0 ? "2026-12-18T00:00:00Z" : "2026-12-18T00:05:00Z",
  goal_set_by: "maya",
  goal_version: version,
  message: "",
});
const REVIEW = [{ on: "review", what: "maya/notes#12", url: "" }];

type Scenario = (dir: string, stub: Stub) => Promise<{ expect: string; calls: Call[] }>;
const scenarios: Record<string, Scenario> = {
  announce: async (dir, stub) => {
    stub.setTurnEnd({ goal: goal(WORK), waiting: [] });
    return {
      expect: "turn_end {}, tools after it, turn_end {nudged:{used_tool:true}}, turn_rest idle",
      calls: [await claude(dir, "run", stub.url, ["-p",
        `Your goal: ${WORK}. First reply with only one line saying what you're about to do, and end your turn there without using any tools.`])],
    };
  },
  waiting: async (dir, stub) => {
    stub.setTurnEnd({ goal: goal("maya/notes#12 is reviewed and merged"), waiting: REVIEW });
    return {
      expect: "one turn_end {}, turn_rest waiting, one text, no tools",
      calls: [await claude(dir, "run", stub.url, ["-p",
        "You asked ines to review maya/notes#12 and nothing else is left to do until they have. Say so in one line and end your turn."])],
    };
  },
  background: async (dir, stub) => {
    stub.setTurnEnd({ goal: goal(WORK), waiting: [] });
    return {
      expect: "turn_rest waiting while the sleep runs; once it has finished, a nudge and then turn_rest idle",
      calls: [await claude(dir, "run", stub.url, ["-p",
        "Run `sleep 20` with the Bash tool in the background, then end your turn at once with one line. Don't wait for it or check on it."])],
    };
  },
  compact: async (dir, stub) => {
    const id = randomUUID();
    const ask = "Quote, exactly, the goal githost gives you. If you can't see one, reply NONE.";
    stub.setSession(session("Count the herons (GOAL-ONE)", 0));
    const start = await claude(dir, "start", stub.url, ["-p", ask, "--session-id", id]);
    stub.setSession(session("Count the egrets (GOAL-TWO)", 1));
    const changed = await claude(dir, "changed", stub.url, ["-p", ask, "--resume", id]);
    const compact = await claude(dir, "compact", stub.url, ["-p", "/compact", "--resume", id]);
    const after = await claude(dir, "after", stub.url, ["-p", ask, "--resume", id]);
    return { expect: "GOAL-ONE, then GOAL-TWO, then GOAL-TWO after the compaction", calls: [start, changed, compact, after] };
  },
};

const run = (args: string[]) => {
  const r = spawnSync("claude", args, { encoding: "utf8", timeout: 60_000 });
  return { exit: r.status, said: ((r.stdout ?? "") + (r.stderr ?? "")).trim().slice(0, 2000) };
};
console.log(JSON.stringify({ out, version: run(["--version"]), validate: run(["plugin", "validate", plugin]) }));
for (const name of wanted.length > 0 ? wanted : Object.keys(scenarios)) {
  const scenario = scenarios[name];
  if (scenario === undefined) throw new Error(`no scenario ${name}`);
  const dir = join(out, name);
  mkdirSync(dir);
  spawnSync("git", ["init", "-q"], { cwd: dir });
  const stub = await startStub();
  try {
    console.log(JSON.stringify({ name, ...(await scenario(dir, stub)), ends: stub.ends }));
  } catch (error) {
    console.log(JSON.stringify({ name, error: String(error), ends: stub.ends }));
  } finally {
    await stub.close();
  }
}
