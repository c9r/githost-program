// The real Claude Code with the real githost plugin, against a fake model and a fake githost on
// loopback. It spends nothing and needs no sign-in: the key is made up and the config folder is new.
// What's real: the harness, its hooks, helpers and workflows. What isn't: how a model behaves.
//
//   node claude-fake-model.ts <githost>/plugins/githost <tools|helpers|workflow>
//
// In the environment: BUDGET and PRICE (dollars; PRICE is what one request costs), HELPER_PRICE,
// CROWD (how many helpers), STEPS (commands each runs), TURNS, SLOW (ms a helper's answer takes),
// DOWN=from-to (ms during which githost is away), RUNS=1 (as githostd starts a session),
// LINGER (ms to wait after the last turn, to see what it does by itself), HUNG=from-to (githost takes calls and never answers), DELIVER=1 (deliver one thing first: without it the plugin on main before the stop never
// reports), RESUME=1 (end the session and resume it once, with the same prompts again),
// MODEL, DEBUG_GREP (lines of Claude Code's debug log to print).
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, existsSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const [plugin, scenario, mode = "spent"] = process.argv.slice(2);
if (plugin === undefined || scenario === undefined) throw new Error("usage");
const work = realpathSync(mkdtempSync(join(tmpdir(), "rw-")));
const log: string[] = [];
const t0 = Date.now();
const say = (s: string): void => { log.push(`${String(Date.now() - t0).padStart(6)}ms ${s}`); };

// ---- the model
const STEPS = Number(process.env.STEPS ?? 6);
let requests = 0, cost = 0, warned = false;
/** Helpers or workflow agents; dollars a main or helper request costs; how long a helper's answer takes. */
const CROWD = Number(process.env.CROWD ?? (scenario === "workflow" ? 6 : 3));
const PRICE = Number(process.env.PRICE ?? 1);
const HELPER_PRICE = Number(process.env.HELPER_PRICE ?? PRICE);
const SLOW = Number(process.env.SLOW ?? 0);
type Block = { type: "text"; text: string } | { type: "tool_use"; name: string; input: unknown };
const textOf = (m: { content: unknown }): string => typeof m.content === "string" ? m.content : JSON.stringify(m.content);
function answer(body: { messages: { role: string; content: unknown }[]; tools?: { name: string }[] }): Block[] {
  const whole = JSON.stringify(body.messages);
  const helper = /HELPER-(\d+)/.exec(textOf(body.messages[0] ?? { content: "" }))?.[0];
  const done = (whole.match(/"type":"tool_use"/g) ?? []).length;
  const names = new Set((body.tools ?? []).map((t) => t.name));
  if (helper === undefined && scenario !== "tools" && done === 0) {
    if (scenario === "helpers")
      return Array.from({ length: CROWD }, (_, i) => i + 1).map((i) => ({ type: "tool_use", name: names.has("Agent") ? "Agent" : "Task", input: { description: "h" + i, prompt: "HELPER-" + i, subagent_type: "general-purpose", run_in_background: false } }));
    return [{ type: "tool_use", name: "Workflow", input: { script: "export const meta = {name:'w',description:'w',phases:[{title:'a'}]}\nphase('a')\nconst r = await parallel(Array.from({length:" + String(CROWD) + "}, (_, i) => i + 1).map(i => () => agent('HELPER-'+i)))\nreturn r" } }];
  }
  if (helper === undefined && scenario !== "tools") return [{ type: "text", text: "all done" }];
  if (done >= STEPS || !names.has("Bash")) return [{ type: "text", text: "finished " + (helper ?? "main") }];
  return [{ type: "tool_use", name: "Bash", input: { command: `echo ${helper ?? "main"} ${done} >> steps.txt`, description: "step" } }];
}
let mid = 0;
const model = createServer((req, res) => {
  let raw = ""; req.on("data", (c) => (raw += c)); req.on("end", async () => {
    if (!(req.url ?? "").startsWith("/v1/messages") || (req.url ?? "").includes("count_tokens")) { res.writeHead(404).end("{}"); return; }
    const body = JSON.parse(raw);
    const id = /HELPER-(\d+)/.exec(textOf(body.messages[0]))?.[0] ?? "main";
    const main = (body.tools ?? []).length > 0;
    const blocks = main ? answer(body) : [{ type: "text", text: "ok" } as Block];
    const price = id === "main" ? PRICE : HELPER_PRICE;
    if (main) {
      requests++;
      cost += price;
      if (id === "main" && !warned && JSON.stringify(body.messages).includes("githost budget: about")) {
        warned = true;
        say(`THE WARNING IS IN THIS REQUEST, number ${requests}`);
      }
    }
    say(`model request ${main ? requests : "(aux)"} from ${id}: ${blocks.map((b) => b.type === "text" ? "text" : b.name).join(",")}`);
    if (process.env.SHOW && main) { const l = body.messages.at(-1); say("   last: " + textOf(l).slice(-400)); }
    const usage = { input_tokens: 10, output_tokens: Math.round(price * 40000), cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
    const stop = blocks.some((b) => b.type === "tool_use") ? "tool_use" : "end_turn";
    const msg = { id: "msg_" + ++mid, type: "message", role: "assistant", model: body.model, stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } };
    const full = blocks.map((b, i) => b.type === "text" ? b : { ...b, id: `toolu_${mid}_${i}` });
    if (SLOW > 0 && main && id !== "main") await new Promise((r) => setTimeout(r, SLOW));
    if (body.stream !== true) { res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ...msg, content: full, stop_reason: stop, usage })); return; }
    res.writeHead(200, { "content-type": "text/event-stream" });
    const ev = (type: string, d: object): void => void res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`);
    ev("message_start", { message: { ...msg, content: [] } });
    full.forEach((b, index) => {
      if (b.type === "text") { ev("content_block_start", { index, content_block: { type: "text", text: "" } }); ev("content_block_delta", { index, delta: { type: "text_delta", text: b.text } }); }
      else { ev("content_block_start", { index, content_block: { type: "tool_use", id: b.id, name: b.name, input: {} } }); ev("content_block_delta", { index, delta: { type: "input_json_delta", partial_json: JSON.stringify(b.input) } }); }
      ev("content_block_stop", { index });
    });
    ev("message_delta", { delta: { stop_reason: stop, stop_sequence: null }, usage }); ev("message_stop", {}); res.end();
  });
});
await new Promise<void>((r) => model.listen(0, "127.0.0.1", r));
const modelPort = (model.address() as { port: number }).port;

// ---- githost: the stub's wire, with a budget
const BUDGET = Number(process.env.BUDGET ?? 3); // dollars; each model request below costs $1 (40k out at $25/M)
let spent = 0, sentOne = false, told = 0;
const reply = (v: object) => ({ content: [{ type: "text", text: JSON.stringify(v) }], structuredContent: v, isError: false });
const session = { id: "s1", state: "running", started_at: "2026-12-15T10:00:00Z", goal: null, goal_version: 0, goal_set_at: "2026-12-15T10:00:00Z", guide: null, role: null };
const tools = ["take_delivery", "ack_delivery", "session", "report_usage"].map((name) => ({ name, description: name, inputSchema: { type: "object", properties: {} } }));
const host = createServer((req, res) => {
  let raw = ""; req.on("data", (c) => (raw += c)); req.on("end", () => void (async () => {
    // githost away: DOWN=from-to, in milliseconds since the start
    const [from = 0, to = 0] = (process.env.DOWN ?? "0-0").split("-").map(Number);
    if (Date.now() - t0 >= from && Date.now() - t0 < to) { res.writeHead(503).end(); return; }
    if (req.method !== "POST") { res.writeHead(405).end(); return; }
    const m = JSON.parse(raw);
    if (m.id === undefined) { res.writeHead(202).end(); return; }
    // githost takes a call and never answers it: HUNG=from-to
    const [hung = 0, until = 0] = (process.env.HUNG ?? "0-0").split("-").map(Number);
    if (process.env.CALLS && m.method === "tools/call") say(`call ${m.params.name}`);
    if (m.method === "tools/call" && Date.now() - t0 >= hung && Date.now() - t0 < until) return;
    let result: object = {};
    if (m.method === "initialize") result = { protocolVersion: m.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "githost", version: "1" } };
    if (m.method === "tools/list") result = { tools };
    if (m.method === "tools/call") {
      const n = m.params.name, a = m.params.arguments ?? {};
      if (n === "take_delivery" && process.env.DELIVER && !sentOne) { sentOne = true; result = reply({ delivery: { id: "d1", more: 0, lines: [{ thread: "t", reason: "assigned", subject: { type: "Issue", repo: "o/r", number: 1, title: "x", url: "http://h/o/r/issues/1" }, change: "assigned to you" }] } }); } else if (n === "take_delivery") { await new Promise((r) => setTimeout(r, 1000)); result = reply({ delivery: null }); }
      else if (n === "session") result = reply({ session });
      else if (n === "report_usage") {
        for (const t of a.turns) for (const u of t.usage ?? []) spent += u.output_tokens * 25 / 1e6;
        for (const t of a.turns) told += t.cost_usd ?? 0;
        const out = mode === "spent" && spent >= BUDGET;
        say(`report_usage ${JSON.stringify(a.turns.map((t: { state: string; usage: { requests: number }[] }) => [t.state, t.usage.reduce((s, u) => s + u.requests, 0)]))} -> spent $${spent} of $${BUDGET}, exhausted ${out}; Claude Code's own cost so far $${told.toFixed(2)}`);
        result = reply({ recorded: a.turns.length, exhausted: out, budget: { budget_usd: BUDGET, spent_usd: spent, allotted_usd: 0, headroom_usd: Math.max(0, BUDGET - spent), exhausted: out } });
      } else result = reply({});
    }
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ jsonrpc: "2.0", id: m.id, result }));
  })());
});
await new Promise<void>((r) => host.listen(0, "127.0.0.1", r));
const hostPort = (host.address() as { port: number }).port;
writeFileSync(join(work, "mcp.json"), JSON.stringify({ mcpServers: { githost: { type: "http", url: `http://127.0.0.1:${hostPort}/mcp` } } }));

// ---- Claude Code
const env: Record<string, string> = {};
for (const [k, v] of Object.entries(process.env)) if (v !== undefined && !/^(CLAUDE|ANTHROPIC|PROGRAM|AI_AGENT)/.test(k)) env[k] = v;
// RUNS=1: as githostd starts one, so the plugin knows githost keeps its budget
writeFileSync(join(work, "settings.json"), JSON.stringify({ env: process.env.RUNS ? { GITHOST_SESSION: "n1" } : {} }));
Object.assign(env, { ANTHROPIC_BASE_URL: `http://127.0.0.1:${modelPort}`, ANTHROPIC_API_KEY: "fake-key-for-loopback", CLAUDE_CONFIG_DIR: join(work, "cfg"), CLAUDE_CODE_TMPDIR: work, CLAUDE_TMPDIR: work, TMPDIR: work, CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1", NO_PROXY: "127.0.0.1,localhost", no_proxy: "127.0.0.1,localhost" });
let native = "", child: ReturnType<typeof launch>;
const launch = () => spawn(process.env.CLAUDE_CODE_EXECPATH ?? "", ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--plugin-dir", plugin, "--mcp-config", join(work, "mcp.json"), "--strict-mcp-config", "--settings", join(work, "settings.json"), "--permission-mode", "bypassPermissions", "--model", process.env.MODEL ?? "claude-opus-5-5", "--debug-file", join(work, "debug.log"), ...(native === "" ? [] : ["--resume", native])], { cwd: work, env });
const prompt = (text: string): void => void child.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content: text } }) + "\n");
let turns = 0, buf = "";
const TURNS = Number(process.env.TURNS ?? 2);
async function run(): Promise<void> {
child = launch(); turns = 0; buf = "";
child.stdout.on("data", (c) => { buf += c; let i; while ((i = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); if (line === "") continue; const m = JSON.parse(line); native = m.session_id ?? native;
  if (m.type === "assistant") for (const b of m.message.content) if (b.type === "text") say(`   [${m.parent_tool_use_id ? "helper" : "main"}] says: ${b.text.slice(0, 300)}`);
  if (m.type === "result") { turns++; say(`turn ${turns} ended: ${m.subtype}`); setTimeout(() => { if (turns < TURNS) { say("next prompt sent"); prompt("go on"); } else if (process.env.LINGER) { if (turns === TURNS) setTimeout(() => child.stdin.end(), Number(process.env.LINGER)); } else if (scenario !== "workflow" || process.env.TURNS) child.stdin.end(); else setTimeout(() => child.stdin.end(), 5000); }, 1500); }
} });
child.stderr.on("data", (c) => say("stderr: " + String(c).slice(0, 400)));
const timer = setTimeout(() => { say("TIMEOUT"); child.kill(); }, 90_000);
prompt("start");
await new Promise((r) => child.on("close", r)); clearTimeout(timer);
}
await run();
if (process.env.RESUME) { say("---- the session ended; resumed"); await run(); }
console.log(log.join("\n"));
console.log(`\n${scenario}: ${requests} model requests, $${cost.toFixed(2)} used of $${BUDGET} (${((cost / BUDGET) * 100).toFixed(0)}%); commands run: ${existsSync(join(work, "steps.txt")) ? readFileSync(join(work, "steps.txt"), "utf8").trim().split("\n").length : 0}`);
if (process.env.DEBUG_GREP) { const d = readFileSync(join(work, "debug.log"), "utf8"); console.log(d.split("\n").filter((l) => new RegExp(process.env.DEBUG_GREP ?? "").test(l)).slice(0, 30).join("\n")); }
model.closeAllConnections(); host.closeAllConnections(); model.close(); host.close(); process.exit(0);
