// One commit_files call on githost/program's trial/beat-2: node commit.ts "<message>" <repo path>=<local file>...
import { readFileSync } from "node:fs";
import { join } from "node:path";
const [message = "", ...pairs] = process.argv.slice(2);
const token = readFileSync(join(import.meta.dirname, ".keys", "back-word"), "utf8").trim();
const V = "2026-07-28";
const tip = ((await (await fetch("https://githost.ai/api/v3/repos/githost/program/branches/trial%2Fbeat-2", { headers: { authorization: "Bearer " + token } })).json()) as { commit: { sha: string } }).commit.sha;
const edits = pairs.map((p) => { const [path = "", file = ""] = p.split("="); return { path, content: readFileSync(file, "utf8") }; });
const r = await fetch("https://githost.ai/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: "Bearer " + token, "mcp-protocol-version": V, "mcp-method": "tools/call", "mcp-name": "commit_files" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { _meta: { "io.modelcontextprotocol/protocolVersion": V }, name: "commit_files", arguments: { repo: "githost/program", branch: "trial/beat-2", message: message + "\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>", expect: tip, edits: edits.map((e) => ({ ...e })) } } }) });
const t = await r.text();
console.log(t.slice(0, 400));
