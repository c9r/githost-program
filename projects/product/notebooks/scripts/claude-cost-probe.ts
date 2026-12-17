// What Claude Code's own cost says across a resume, and for each kind of request. A stand-in model on
// loopback and a made-up key: it spends nothing. Run inside Claude Code: node claude-cost-probe.ts
// back-budget, 2026-12-15.
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
const work = realpathSync(mkdtempSync(join(process.env.TMPDIR!, "cost-")));
const out = join(work, "out.txt");
const MOD = String.raw`import type { Register } from "claude-code";
async function show($: any, at: string): Promise<void> {
  const u = await $.session.usage();
  await $.process.run(["sh", "-c", 'printf "%s\\n" "$1" >> "$2"', "sh", at + " " + JSON.stringify(u.cost ?? null), "PROBE_FILE"]);
}
export const register: Register = (on) => {
  on("session.start", async ($: any, e: any, next: any) => { await show($, "  session.start before"); const r = await next(e); await show($, "  session.start after"); return r; });
  on("turn.step", async function* ($: any, e: any, next: any) {
    await show($, "  step before");
    const it = next(e);
    let r = await it.next();
    while (!r.done) { if (r.value.kind === "stop") await show($, "  step at stop chunk"); yield r.value; r = await it.next(); }
    await show($, "  step returned");
    return r.value;
  });
  on("turn.complete", async ($: any, e: any, next: any) => { const r = await next(e); await show($, "  turn.complete"); return r; });
};
`;
mkdirSync(join(work, "mod/.claude-plugin"), { recursive: true }); mkdirSync(join(work, "mod/hooks"));
writeFileSync(join(work, "mod/.claude-plugin/plugin.json"), '{ "name": "probe", "version": "0.1.0", "description": "prints session cost" }');
writeFileSync(join(work, "mod/hooks/hooks.json"), '{ "modules": ["./register.ts"] }');
writeFileSync(join(work, "mod/hooks/register.ts"), MOD.replace("PROBE_FILE", out));
let usage: object = {}; let n = 0;
const srv = createServer((req, res) => { let raw = ""; req.on("data", (c) => (raw += c)); req.on("end", () => {
  if (!(req.url ?? "").startsWith("/v1/messages") || (req.url ?? "").includes("count_tokens")) { res.writeHead(404).end("{}"); return; }
  const b = JSON.parse(raw); n++;
  appendFileSync(out, `  request ${b.model} speed=${b.speed ?? "-"} tools=${(b.tools ?? []).length}\n`);
  const msg = { id: "msg_" + String(n) + String(Date.now()), type: "message", role: "assistant", model: b.model, content: [], stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } };
  if (b.stream !== true) { res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ...msg, content: [{ type: "text", text: "ok" }], stop_reason: "end_turn", usage })); return; }
  res.writeHead(200, { "content-type": "text/event-stream" });
  const ev = (type: string, d: object): void => void res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`);
  ev("message_start", { message: msg }); ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
  ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: "ok" } }); ev("content_block_stop", { index: 0 });
  ev("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage }); ev("message_stop", {}); res.end();
}); });
await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
const port = (srv.address() as { port: number }).port;
const env: Record<string, string> = {};
for (const [k, v] of Object.entries(process.env)) if (v !== undefined && !/^(CLAUDE|ANTHROPIC|PROGRAM|AI_AGENT)/.test(k)) env[k] = v;
Object.assign(env, { ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`, ANTHROPIC_API_KEY: "fake-key-for-loopback", CLAUDE_CONFIG_DIR: join(work, "cfg"), CLAUDE_CODE_TMPDIR: work, TMPDIR: work, CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1", NO_PROXY: "127.0.0.1", no_proxy: "127.0.0.1" });
const run = async (label: string, u: object, args: string[]): Promise<string> => {
  usage = u; appendFileSync(out, label + "\n");
  const c = spawn(process.env.CLAUDE_CODE_EXECPATH!, ["-p", "hello", "--output-format", "json", "--plugin-dir", join(work, "mod"), "--permission-mode", "bypassPermissions", "--debug-file", join(work, "debug.log"), ...args], { cwd: work, env, stdio: ["ignore", "pipe", "pipe"] });
  let o = "", er = ""; c.stdout.on("data", (d) => (o += d)); c.stderr.on("data", (d) => (er += d));
  const t = setTimeout(() => c.kill(), 60_000); await new Promise((r) => c.on("close", r)); clearTimeout(t);
  try { const j = JSON.parse(o); const r = Array.isArray(j) ? j.at(-1) : j; appendFileSync(out, `  result total_cost_usd=${r.total_cost_usd}\n`); return r.session_id; } catch { appendFileSync(out, "  ?? " + o.slice(0, 300) + er.slice(0, 300) + "\n"); return ""; }
};
const u = (o: object): object => ({ input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, ...o });
const O = ["--model", "claude-opus-5-5"];
const id = await run("opus-5-5, 50k out: list $1.00", u({ output_tokens: 50_000 }), O);
await run("resumed, 50k out: list $1.00 more", u({ output_tokens: 50_000 }), [...O, "--resume", id]);
await run("resumed again, 50k out", u({ output_tokens: 50_000 }), [...O, "--resume", id]);
await run("opus-5-5, 100k one-hour write: list $0.80", u({ cache_creation_input_tokens: 100_000, cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 100_000 } }), O);
await run("opus-5-5, 10 searches", u({ server_tool_use: { web_search_requests: 10 } }), O);
await run("haiku-5-5, 1M in over the long line: list $0.10, long $0.50", u({ input_tokens: 1_000_000 }), ["--model", "claude-haiku-5-5"]);
await run("haiku-5-5, 100k in: list $0.01", u({ input_tokens: 100_000 }), ["--model", "claude-haiku-5-5"]);
await run("unknown model, 50k out", u({ output_tokens: 50_000 }), ["--model", "claude-nova-9"]);
console.log(readFileSync(out, "utf8")); console.log(readFileSync(join(work, "debug.log"), "utf8").split("\n").filter((l) => /probe/.test(l)).slice(0, 8).join("\n"));
srv.closeAllConnections(); srv.close(); process.exit(0);
