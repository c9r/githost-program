// `node githost.ts <tool> '<json arguments>'`: one call to githost's MCP server, as the token in $GH_TOKEN_FILE.
import { readFileSync } from "node:fs";
const V = "2026-07-28";
const [name, args] = process.argv.slice(2);
const base = process.env.GH_BASE ?? "http://127.0.0.1:8843";
const token = readFileSync(process.env.GH_TOKEN_FILE ?? "", "utf8").trim();
const method = name === undefined ? "tools/list" : "tools/call";
const r = await fetch(base + "/mcp", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    authorization: "Bearer " + token,
    "mcp-protocol-version": V,
    "mcp-method": method,
    ...(name === undefined ? {} : { "mcp-name": name }),
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method,
    params: {
      _meta: { "io.modelcontextprotocol/protocolVersion": V },
      ...(name === undefined ? {} : { name, arguments: JSON.parse(args ?? "{}") }),
    },
  }),
});
const text = await r.text();
const body = JSON.parse(text.startsWith("{") ? text : (/^data: (.*)$/m.exec(text)?.[1] ?? "{}"));
if (body.error !== undefined) console.log(JSON.stringify(body.error));
else if (name === undefined)
  for (const t of body.result.tools) console.log("- " + t.name + ": " + t.description + "\n  arguments: " + JSON.stringify(t.inputSchema.properties));
else if (process.env.GH_RAW === "1") console.log(JSON.stringify(body.result.structuredContent ?? body.result));
else console.log(body.result.content.map((c: { text?: string }) => c.text ?? "").join("\n"));
