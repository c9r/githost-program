import { api, say, B, TOKEN } from "./lib.ts";
for (const p of ["/api/repos/geo/orbit/record?brief=true", "/api/repos/geo/orbit/projects", "/api/repos/geo/orbit/projects?path=projects/geocoding", "/api/repos/geo/orbit/issues/schema", "/api/repos/geo/orbit/issues/counts", "/api/repos/geo/orbit/board/columns"]) {
  const r = await api("GET", p); say(p, r.status, JSON.stringify(r.json).slice(0, 260));
}
// MCP
let sid: string | null = null;
async function mcp(method: string, params: unknown, id = 1) {
  const r = await fetch(B + "/mcp", { method: "POST", headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json", accept: "application/json, text/event-stream", ...(sid ? { "mcp-session-id": sid } : {}) }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }) });
  sid = r.headers.get("mcp-session-id") ?? sid;
  const t = await r.text();
  const line = t.split("\n").find((l) => l.startsWith("data:"));
  try { return JSON.parse(line ? line.slice(5) : t); } catch { return { status: r.status, raw: t.slice(0, 200) }; }
}
say("init:", JSON.stringify(await mcp("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "parity", version: "0" } })).slice(0, 200));
await fetch(B + "/mcp", { method: "POST", headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json", accept: "application/json, text/event-stream", ...(sid ? { "mcp-session-id": sid } : {}) }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) });
const list = await mcp("tools/list", {}, 2);
const tools = (list.result?.tools ?? []).map((t: any) => t.name);
say("tools:", tools.length, tools.filter((n: string) => /board|project|record|schema|promote|show_|view/.test(n)));
for (const [name, args] of [["record", { repo: "geo/orbit" }], ["project", { repo: "geo/orbit", path: "projects/geocoding" }], ["board", { repo: "geo/orbit", path: "projects/geocoding" }], ["board", { repo: "geo/orbit", view: "roadmap" }], ["schema", { repo: "geo/orbit", path: "projects/billing" }], ["show_project", { repo: "geo/orbit", path: "projects/geocoding" }]] as const) {
  const r = await mcp("tools/call", { name, arguments: args }, 3);
  const c = r.result?.content?.[0]?.text ?? JSON.stringify(r.error ?? r).slice(0, 200);
  say(`mcp ${name} ${JSON.stringify(args)}:`, r.result?.isError ? "isError " : "", String(c).replace(/\s+/g, " ").slice(0, 300));
}
