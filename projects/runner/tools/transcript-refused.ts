// An upload nobody has said yes to, against a served githost: begin_session, then append_transcript three ways,
// each refused not-chosen, and the transcript read back empty. Run: node transcript-refused.ts <githost checkout>
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const at = (p: string) => join(resolve(process.argv[2] ?? ""), p);
const kit = await import(at("tests/api/system.ts"));
const system = await kit.startSystem({ tmp: mkdtempSync(join(tmpdir(), "refused-")), port: 8797, token: "refused" });
const base: string = system.base;
const run = Date.now().toString(36);
try {
  const ada = await system.person(`ada-${run}`);
  const post = async (path: string, token: string, body: unknown, method = "POST") => {
    const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json, text/event-stream" }, ...(method === "GET" ? {} : { body: JSON.stringify(body) }) });
    const t = await r.text();
    return { status: r.status, text: t };
  };
  const bot = JSON.parse((await post("/api/v3/user/agents", ada.token, { name: `scout-${run}` })).text) as { login: string; token: string };
  const tool = async (token: string, name: string, args: object) => {
    const r = await post("/mcp", token, { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } });
    const json = r.text.startsWith("{") ? r.text : (r.text.split("\n").find((l) => l.startsWith("data: ")) ?? "data: {}").slice(6);
    return (JSON.parse(json) as { result?: { structuredContent?: any; isError?: boolean; content?: unknown } }).result ?? { raw: r };
  };
  const begun: any = await tool(bot.token, "begin_session", { native_id: crypto.randomUUID(), machine_id: crypto.randomUUID(), machine_name: "a laptop" });
  console.log("begin", JSON.stringify(begun.structuredContent ?? begun));
  const session = begun.structuredContent.session as string;
  const MARK = `made-up-${run}`;
  for (const [what, args] of [["asked with no text", { offset: 0, text: "" }], ["a line", { offset: 0, text: `{"said":"${MARK}"}\n` }], ["a last line", { offset: 0, text: `{"said":"${MARK}"}\n`, last: true }]] as const) {
    const r: any = await tool(bot.token, "append_transcript", { session, ...args });
    console.log(what, JSON.stringify(r.structuredContent ?? r));
    assert.equal(r.structuredContent?.refused, "not-chosen");
  }
  for (const [who, token] of [["its owner", ada.token], ["the agent", bot.token]] as const) {
    const r = await post(`/api/v3/users/${encodeURIComponent(bot.login)}/sessions/${session}/transcript`, token, undefined, "GET");
    console.log(`${who} reads its transcript`, r.status, r.text.length, "bytes", r.text.includes(MARK) ? "HOLDS THE TEXT" : "without the text", r.text.slice(0, 160));
    assert.ok(!r.text.includes(MARK));
  }
  console.log("refused: ok");
} finally {
  await system.stop();
}
