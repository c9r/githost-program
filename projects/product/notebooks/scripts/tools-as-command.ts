// A githost server's MCP tools as a command, for a test agent that has no MCP client of its own.
//   node tools.ts <dir> tools
//   node tools.ts <dir> call <tool> '<json arguments, or - for stdin>'
// <dir>/.env.json holds {base, token}. Each call is appended to calls.jsonl beside <dir>.
import { appendFileSync, readFileSync } from "node:fs";
const [dir, verb, name, given] = process.argv.slice(2);
const { base, token } = JSON.parse(readFileSync(dir + "/.env.json", "utf8"));
const rpc = async (method: string, params: unknown): Promise<unknown> => {
  const r = await fetch(base + "/mcp", { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "application/json, text/event-stream", "MCP-Protocol-Version": "2025-06-18" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const b = JSON.parse(await r.text());
  if (b.error !== undefined) throw new Error(JSON.stringify(b.error));
  return b.result;
};
const get = (o: unknown, k: string): unknown => Reflect.get(Object(o), k);
if (verb === "tools") {
  const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "agent", version: "1" } });
  console.log(String(get(init, "instructions")) + "\n");
  for (const t of get(await rpc("tools/list", {}), "tools") as unknown[]) console.log(`## ${String(get(t, "name"))}\n${String(get(t, "description"))}\n${JSON.stringify(get(t, "inputSchema"))}\n`);
} else {
  const args = JSON.parse(given === "-" ? readFileSync(0, "utf8") : (given ?? "{}"));
  const out = await rpc("tools/call", { name, arguments: args });
  appendFileSync(dir + "/../calls.jsonl", JSON.stringify({ at: new Date().toISOString(), dir, name, args, isError: get(out, "isError") ?? false }) + "\n");
  for (const c of get(out, "content") as unknown[]) console.log(String(get(c, "text")));
}
