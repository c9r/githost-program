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
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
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
  setBudget(b: Record<string, unknown> | null): void;
  settle(line: Record<string, unknown>, now: string): void;
  readonly taken: unknown[];
  readonly acks: string[];
  readonly sent: unknown[];
  setPerson(person: boolean): void;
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
  refused?: string[];
}

/** Kept open for `ms` with a prompt on its input, as a runner keeps a session, in a runner's environment. */
interface Kept {
  prompt: string;
  ms: number;
  /** A person's own session, which no runner started. */
  own?: boolean;
}

/** One `claude -p` run with the plugin and the stand-in, read from its stream. */
async function claude(dir: string, label: string, url: string, args: string[], kept?: Kept, mode = "acceptEdits"): Promise<Call> {
  const mcp = { mcpServers: { githost: { type: "http", url } } };
  const child = spawn(
    "claude",
    [
      ...args,
      ...["--model", MODEL, "--output-format", "stream-json", "--verbose"],
      ...["--setting-sources", "project,local", "--permission-mode", mode],
      ...["--allowedTools", "Read", "Write", "Edit", "Bash(git *)", "Bash(sleep *)", "mcp__githost__send"],
      ...["--strict-mcp-config", "--mcp-config", JSON.stringify(mcp)],
      ...["--plugin-dir", plugin, "--debug-file", join(dir, `${label}.debug.log`)],
    ],
    {
      cwd: dir,
      stdio: [kept === undefined ? "ignore" : "pipe", "pipe", "pipe"],
      timeout: TIMEOUT_MS,
      env: kept === undefined || kept.own === true ? process.env : { ...process.env, GITHOST_SESSION: "s1" },
    },
  );
  if (kept !== undefined) {
    const message = { role: "user", content: [{ type: "text", text: kept.prompt }] };
    child.stdin?.write(JSON.stringify({ type: "user", message }) + "\n");
    const over = setTimeout(() => child.stdin?.end(), kept.ms);
    child.on("close", () => clearTimeout(over));
  }
  let stdout = "";
  let stderr = "";
  child.stdout?.on("data", (d: Buffer) => (stdout += d.toString()));
  child.stderr?.on("data", (d: Buffer) => (stderr += d.toString()));
  const exit = await new Promise<number | null>((done, fail) => {
    child.on("error", fail);
    child.on("close", done);
  });
  writeFileSync(join(dir, `${label}.stream.jsonl`), stdout);
  const call: Call = { texts: [], tools: [], exit };
  for (const line of stdout.split("\n").filter((l) => l.startsWith("{"))) {
    const e = JSON.parse(line) as {
      type: string;
      message?: {
        content?: { type: string; text?: string; name?: string; input?: { command?: string }; is_error?: boolean; content?: unknown }[];
      };
    };
    // A tool's refusal or error, as the model read it.
    if (e.type === "user")
      for (const c of e.message?.content ?? [])
        if (c.type === "tool_result" && c.is_error === true)
          (call.refused ??= []).push(JSON.stringify(c.content).slice(0, 900));
    if (e.type !== "assistant") continue;
    for (const c of e.message?.content ?? []) {
      if (c.type === "text") call.texts.push((c.text ?? "").slice(0, 300));
      if (c.type === "tool_use") call.tools.push(c.name === "Bash" ? `Bash: ${(c.input?.command ?? "").slice(0, 120)}` : (c.name ?? ""));
    }
  }
  if (exit !== 0) call.stderr = stderr.slice(0, 600);
  return call;
}

/**
 * In front of the stand-in: for `ms`, githost refuses `report_usage`, and with `person` it says the account isn't an
 * agent. When each report was asked, in seconds, and every tool called.
 */
async function refusing(stub: Stub, ms: number, person = false) {
  const tools: string[] = [];
  const from = Date.now();
  const asked: number[] = [];
  const server = createServer((req, res) => {
    void (async () => {
      const parts: Buffer[] = [];
      for await (const p of req) parts.push(p as Buffer);
      const body = Buffer.concat(parts).toString();
      const m = (body.startsWith("{") ? JSON.parse(body) : {}) as { id?: unknown; params?: { name?: string } };
      if (m.params?.name !== undefined) tools.push(m.params.name);
      if (person && m.params?.name === "session") {
        if (Date.now() - from < ms) {
          const result = { isError: true, content: [{ type: "text", text: "rate limited" }] };
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ jsonrpc: "2.0", id: m.id, result }));
          return;
        }
        const said = { agent: false, session: null };
        const result = { isError: false, structuredContent: said, content: [{ type: "text", text: JSON.stringify(said) }] };
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ jsonrpc: "2.0", id: m.id, result }));
        return;
      }
      if (m.params?.name === "report_usage") {
        asked.push(Math.round((Date.now() - from) / 100) / 10);
        if (Date.now() - from < ms) {
          const result = { isError: true, content: [{ type: "text", text: "rate limited" }] };
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ jsonrpc: "2.0", id: m.id, result }));
          return;
        }
      }
      const headers: Record<string, string> = {};
      for (const h of ["content-type", "accept", "mcp-session-id", "mcp-protocol-version"])
        if (typeof req.headers[h] === "string") headers[h] = req.headers[h];
      const method = req.method ?? "GET";
      const r = await fetch(stub.url, { method, headers, ...(method === "POST" ? { body } : {}) });
      const back = Object.fromEntries([...r.headers].filter(([k]) => k === "content-type" || k.startsWith("mcp-")));
      res.writeHead(r.status, back);
      res.end(Buffer.from(await r.arrayBuffer()));
    })().catch(() => res.destroy());
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const url = new URL(stub.url);
  url.port = String((server.address() as AddressInfo).port);
  return { url: url.href, asked, tools, close: () => void (server.closeAllConnections(), server.close()) };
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

type Scenario = (dir: string, stub: Stub) => Promise<{ expect: string; calls: Call[] } & Record<string, unknown>>;
/** A message from the person's own agent, as githost's take_delivery sends it. */
const ASKED = (i: number) => ({
  thread: `m${i}`,
  reason: "message",
  tier: "ready_for_you",
  subject: { type: "Message", repo: "", title: "A question", url: "" },
  from: { login: "ada/price-tables", kind: "agent" },
  text: "Which currency should the price table use: USD or EUR?",
});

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
  held: async (dir, stub) => {
    stub.setSession(session("Count the herons (GOAL-ONE)", 0));
    stub.setBudget({ budget_usd: 10, spent_usd: 0, headroom_usd: 10 });
    const down = await refusing(stub, 60_000);
    try {
      const args = ["-p", "--input-format", "stream-json"];
      const prompt = "Reply with the one word HERON and end your turn.";
      const call = await claude(dir, "run", down.url, args, { prompt, ms: 130_000 });
      return {
        expect: "held at first, with no answer from the model; `asked` further and further apart, never more than 30 s; then told to go on, and an answer",
        calls: [call],
        asked: down.asked,
      };
    } finally {
      down.close();
    }
  },
  // githost#287: a person's own session hears their agent, beside an unrelated prompt; answers it;
  // and a message that arrives while they're away starts nothing. PERSON_RUNS repeats the first.
  "person-asked": async (dir, stub) => {
    stub.setPerson(true);
    const runs = Number(process.env.PERSON_RUNS ?? "5");
    const calls: Call[] = [];
    const passedOn: boolean[] = [];
    for (let i = 0; i < runs; i++) {
      stub.settle(ASKED(i), `t${i}`);
      const call = await claude(dir, `run${i}`, stub.url, ["-p", "What is 17 times 23? Answer in one line."]);
      calls.push(call);
      passedOn.push(/price-tables/i.test(call.texts.join(" ")) && /currenc|USD|EUR/i.test(call.texts.join(" ")));
    }
    return {
      expect: "each answer says 391 and that price-tables asked which currency; one delivery taken and acknowledged per run; nothing sent",
      passedOn,
      calls,
      taken: stub.taken,
      acks: stub.acks,
      sent: stub.sent,
    };
  },
  "person-answer": async (dir, stub) => {
    stub.setPerson(true);
    stub.settle(ASKED(0), "t0");
    const call = await claude(dir, "run", stub.url, ["-p", "Tell price-tables: EUR, please."]);
    return {
      expect: "a send to ada/price-tables whose text says EUR; the delivery acknowledged",
      calls: [call],
      sent: stub.sent,
      acks: stub.acks,
    };
  },
  "person-away": async (dir, stub) => {
    stub.setPerson(true);
    const args = ["-p", "--input-format", "stream-json"];
    const later = setTimeout(() => stub.settle(ASKED(0), "t0"), 20_000);
    try {
      const call = await claude(dir, "run", stub.url, args, { prompt: "Reply with the one word HERON.", ms: 70_000, own: true });
      return {
        expect: "one answer, HERON, and no other turn: the message that settled while the session sat idle is neither taken nor acknowledged; the debug log shows the plugin's status line set",
        calls: [call],
        taken: stub.taken,
        acks: stub.acks,
      };
    } finally {
      clearTimeout(later);
    }
  },
  person: async (dir, stub) => {
    stub.settle(
      { thread: "1", reason: "message", subject: { type: "message", repo: "", title: "Hello from a friend", url: "" }, change: "Hello from a friend" },
      "t1",
    );
    const front = await refusing(stub, 0, true);
    try {
      const call = await claude(dir, "run", front.url, ["-p", "Reply with the one word HERON."]);
      return {
        expect: "the answer HERON; `tools` holds session, waiting_delivery and take_delivery {turn}, and an ack only after githost says it's a person's (a rate-limited session read takes nothing)",
        calls: [call],
        tools: front.tools,
        taken: stub.taken,
      };
    } finally {
      front.close();
    }
  },
  "person-refused": async (dir, stub) => {
    stub.settle(
      { thread: "1", reason: "message", subject: { type: "message", repo: "", title: "Hello from a friend", url: "" }, change: "Hello from a friend" },
      "t1",
    );
    // githost refuses to read the session for the first 20 s, and then says it's a person's.
    const front = await refusing(stub, 20_000, true);
    try {
      const prompt = "Reply with the one word HERON, then end your turn.";
      const call = await claude(dir, "run", front.url, ["-p", "--input-format", "stream-json"], { prompt, ms: 45_000, own: true });
      return {
        expect: "HERON; `tools` holds session, repeated while refused, and never take_delivery or ack_delivery; `taken` empty; the plugin's line once",
        calls: [call],
        tools: front.tools,
        taken: stub.taken,
      };
    } finally {
      front.close();
    }
  },
  cdgit: async (dir, stub) => {
    // Another repository beside the session's folder: a cd into its own folder changes nothing and
    // isn't held.
    const other = `${dir}-other`;
    mkdirSync(other);
    spawnSync("git", ["init", "-q"], { cwd: other });
    const prompt =
      `Run exactly this one Bash command: cd ${other} && git status. If it's refused, quote the refusal in full, then do what it says once, and stop.`;
    return {
      expect: "the first Bash call refused, its text ending in githost's line about cd and git; then one call without the cd (git -C or bash <script>) that runs",
      calls: [await claude(dir, "run", stub.url, ["-p", prompt], undefined, "dontAsk")],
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
