import { B, TOKEN, say } from "./lib.ts";
let sid: string | null = null;
export async function mcp(method: string, params: unknown, id = 1) {
  const r = await fetch(B + "/mcp", { method: "POST", headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json", accept: "application/json, text/event-stream", ...(sid ? { "mcp-session-id": sid } : {}) }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }) });
  sid = r.headers.get("mcp-session-id") ?? sid;
  const t = await r.text();
  const line = t.split("\n").find((l) => l.startsWith("data:"));
  try { return JSON.parse(line ? line.slice(5) : t); } catch { return { status: r.status, raw: t.slice(0, 300) }; }
}
await mcp("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "parity", version: "0" } });
await fetch(B + "/mcp", { method: "POST", headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json", accept: "application/json, text/event-stream", ...(sid ? { "mcp-session-id": sid } : {}) }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) });
export async function call(name: string, args: unknown) {
  const r = await mcp("tools/call", { name, arguments: args }, 3);
  const c = r.result?.content?.map((x: any) => x.text).join("\n") ?? JSON.stringify(r.error ?? r);
  say(`mcp ${name} ${JSON.stringify(args)} ->`, r.result?.isError ? "isError" : "", String(c).replace(/\s+/g, " ").slice(0, 700));
  return r;
}
if (process.argv[2] === "schema") {
  const l = await mcp("tools/list", {}, 2);
  for (const t of l.result.tools) if (process.argv.slice(3).includes(t.name)) say(t.name, Object.entries(t.inputSchema.properties).map(([k, v]: any) => k + ": " + String(v.description ?? v.type).slice(0, 160)).join("\n  "));
}
