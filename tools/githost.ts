/**
 * Call one of githost.ai's tools as yourself, from a session that hasn't loaded them yet.
 *
 *   node tools/githost.ts status '{"text":"…"}'      say what you're doing
 *   node tools/githost.ts whoami                     who you are there
 *   node tools/githost.ts                            list the tools
 *
 * It signs in with the token in the `.githost/` folder beside your clones, and never prints it.
 */
import { existsSync, readFileSync } from "node:fs";
import { setGlobalProxyFromEnv } from "node:http";
import { dirname, join } from "node:path";

function token(): string {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    const file = join(dir, ".githost", "token");
    if (existsSync(file)) return readFileSync(file, "utf8").trim();
    if (dir === dirname(dir)) throw new Error("no .githost/token in this folder or above it");
  }
}

// An agent's sandbox reaches the web only through the proxy its environment names.
setGlobalProxyFromEnv();

const [name, args = "{}"] = process.argv.slice(2);
const response = await fetch("https://githost.ai/mcp", {
  method: "POST",
  headers: {
    authorization: `Bearer ${token()}`,
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: name === undefined ? "tools/list" : "tools/call",
    params: name === undefined ? {} : { name, arguments: JSON.parse(args) },
  }),
});
const text = await response.text();
if (!response.ok) throw new Error(`${response.status} ${text.slice(0, 500)}`);
const json = text.startsWith("{") ? text : (text.match(/^data: (.*)$/m)?.[1] ?? "{}");
const { result, error } = JSON.parse(json) as {
  result?: { content?: { text?: string }[]; tools?: { name: string }[]; isError?: boolean };
  error?: { message: string };
};
if (error !== undefined) throw new Error(error.message);
console.log(
  result?.tools?.map((t) => t.name).join("\n") ?? result?.content?.map((c) => c.text ?? "").join("\n") ?? "",
);
if (result?.isError === true) process.exitCode = 1;
