// githost's plugin sending a transcript from a real Claude Code: does a plain conversation go up, does
// it go on when it's opened again, and are a fork and one that died mid-turn held? Needs a signed-in
// Claude Code, so it runs outside the agents' sandbox.
//
//   node projects/runner/tools/transcript-real.ts <a clone of githost, on the branch to test>
//
// githost is a stand-in on loopback (the clone's plugins/githost/test/stub.ts behind this file's own
// begin_session and append_transcript), so nothing goes to githost. The conversations are made up, in
// a fresh folder under the system's temp folder, without user settings. It prints counts, statuses,
// line types and the names of their fields, and no text of any line.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const clone = process.argv[2];
if (clone === undefined) throw new Error("name a clone of githost");
const plugin = resolve(clone, "plugins/githost");
const { startStub } = (await import(pathToFileURL(join(plugin, "test/stub.ts")).href)) as {
  startStub: () => Promise<{ url: string; close(): Promise<void> }>;
};
const stub = await startStub();
const MODEL = process.env.MODEL ?? "haiku";
const dir = mkdtempSync(join(tmpdir(), "githost-transcript-real-"));
const projects = join(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude"), "projects");

type Json = Record<string, unknown>;
/** A conversation's own transcript file, by its id; only this run's made-up ones are ever opened. */
const fileOf = (id: string): string | undefined =>
  readdirSync(projects)
    .map((d) => join(projects, d, `${id}.jsonl`))
    .find((p) => existsSync(p));
const linesOf = (id: string): string[] => {
  const p = fileOf(id);
  return p === undefined ? [] : readFileSync(p, "utf8").split("\n").filter((l) => l !== "");
};
/** What a line is, never what it says: its type, and a `+` where it carries a message. */
const kind = (l: string): string => {
  try {
    const o = JSON.parse(l) as Json;
    return String(o.type) + (o.subtype === undefined ? "" : `/${String(o.subtype)}`) + (o.message === undefined ? "" : "+");
  } catch {
    return "not JSON";
  }
};
const kinds = (ls: readonly string[]): string[] => ls.map(kind);

/** githost's side: each Claude Code conversation is a run, and its text is kept as githost would. */
const runs = new Map<string, { native: string; text: string; final: boolean }>();
let atBegin: string[] = [];
const answer = (name: string, a: Json): Json | undefined => {
  if (name === "begin_session") {
    const native = String(a.native_id);
    atBegin = kinds(linesOf(native));
    let id = [...runs].find(([, r]) => r.native === native)?.[0];
    if (id === undefined) runs.set((id = randomUUID().replaceAll("-", "").slice(0, 20)), { native, text: "", final: false });
    return { session: id, transcripts: "githost", agent_id: 7, origin: "http://localhost" };
  }
  if (name === "append_transcript") {
    const r = runs.get(String(a.session));
    if (r === undefined) return { refused: "no-session" };
    const have = Buffer.byteLength(r.text);
    if (a.offset !== have) return { have };
    r.text += String(a.text);
    r.final ||= a.last === true;
    return { bytes: Buffer.byteLength(r.text), final: r.final };
  }
  return name === "end_session" ? { ended: true } : undefined;
};
const OURS = ["begin_session", "append_transcript", "end_session"];
const server = createServer((req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (c: Buffer) => chunks.push(c));
  req.on("end", () => {
    void (async () => {
      const body = Buffer.concat(chunks).toString("utf8");
      const m = (body === "" ? {} : JSON.parse(body)) as { id?: unknown; method?: string; params?: { name?: string; arguments?: Json } };
      const v = m.method === "tools/call" ? answer(m.params?.name ?? "", m.params?.arguments ?? {}) : undefined;
      const json = { "content-type": "application/json" };
      if (v !== undefined) {
        const result = { content: [{ type: "text", text: JSON.stringify(v) }], structuredContent: v, isError: false };
        res.writeHead(200, json).end(JSON.stringify({ jsonrpc: "2.0", id: m.id, result }));
        return;
      }
      const up = await fetch(stub.url, { method: req.method ?? "POST", headers: json, ...(body === "" ? {} : { body }) });
      let said = await up.text();
      if (m.method === "tools/list") {
        const o = JSON.parse(said) as { result: { tools: Json[] } };
        o.result.tools.push(...OURS.map((name) => ({ name, description: "For githost's plugin.", inputSchema: { type: "object" } })));
        said = JSON.stringify(o);
      }
      res.writeHead(up.status, json).end(up.status === 202 ? undefined : said);
    })().catch(() => res.writeHead(502).end());
  });
});
await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}/mcp`;

// Made up, in the shapes the plugin masks itself and the ones it leaves to Claude Code.
const OURS_SECRET = "Zq9".repeat(15).slice(0, 43);
const THEIRS_SECRET = "made-up-heron-" + randomUUID().slice(0, 8);
const ASK = `This is a made-up test. The token is ghp_${OURS_SECRET}.1.4242 and the login is password=${THEIRS_SECRET}. Reply with the one word heron.`;

async function claude(name: string, id: string, args: string[], killWhen?: () => boolean): Promise<void> {
  const before = linesOf(id).length;
  atBegin = [];
  const debug = join(dir, `${name}.debug.log`);
  const child = spawn(
    "claude",
    [
      ...args,
      ...["--model", MODEL, "--output-format", "json", "--setting-sources", "project,local"],
      ...["--allowedTools", "Bash(sleep *)", "--strict-mcp-config"],
      ...["--mcp-config", JSON.stringify({ mcpServers: { githost: { type: "http", url } } })],
      ...["--plugin-dir", plugin, "--debug-file", debug],
    ],
    { cwd: dir, stdio: "ignore", timeout: 300_000 },
  );
  const over = new Promise<number | string | null>((done, fail) => {
    child.on("error", fail);
    child.on("close", (code, signal) => done(code ?? signal));
  });
  let timer: NodeJS.Timeout | undefined;
  if (killWhen !== undefined) timer = setInterval(() => killWhen() && child.kill("SIGKILL"), 500);
  const exit = await over;
  clearInterval(timer);
  const file = linesOf(id);
  const run = [...runs.values()].find((r) => r.native === id);
  const sent = (run?.text ?? "").split("\n").filter((l) => l !== "");
  const log = existsSync(debug) ? readFileSync(debug, "utf8") : "";
  const origin = file.map((l) => (JSON.parse(l) as Json).forkedFrom).find((f) => f !== undefined);
  console.log(
    JSON.stringify({
      name,
      exit,
      began: run !== undefined,
      heldSaid: [...new Set([...log.matchAll(/githost: transcript[^\n"]{0,220}/g)].map((m) => m[0]))],
      linesBefore: before,
      fileAtBegin: atBegin,
      fileAfter: kinds(file.slice(before)),
      sentLines: sent.length,
      notSentAtEnd: kinds(file.slice(sent.length)),
      closed: run?.final === true,
      ourSecretSent: (run?.text ?? "").includes(OURS_SECRET),
      theirSecretSent: (run?.text ?? "").includes(THEIRS_SECRET),
      // A fork's mark, if there is one: the names of its fields.
      forkedFrom: typeof origin === "object" && origin !== null ? Object.keys(origin) : null,
      firstLineFields: file[0] === undefined ? [] : Object.keys(JSON.parse(file[0]) as Json),
    }),
  );
}

try {
  const v = spawnSync("claude", ["--version"], { encoding: "utf8" });
  console.log(JSON.stringify({ version: v.stdout.trim() }));
  const a = randomUUID();
  await claude("plain", a, ["-p", ASK, "--session-id", a]);
  // Expected: goes on where it was. Held here means Claude Code adds lines the plugin doesn't know.
  await claude("again", a, ["-p", "Reply with the one word egret.", "--resume", a]);
  // Expected: held, nothing sent.
  const f = randomUUID();
  await claude("fork", f, ["-p", "Reply with the one word crane.", "--resume", a, "--fork-session", "--session-id", f]);
  // Killed while a tool runs, then opened again. Expected: the second is held.
  const d = randomUUID();
  await claude(
    "died",
    d,
    ["-p", "Run `sleep 60` with the Bash tool, in the foreground, then reply with the one word stork.", "--session-id", d],
    () => linesOf(d).some((l) => l.includes('"tool_use"')),
  );
  await claude("died, again", d, ["-p", "Reply with the one word ibis.", "--resume", d]);
  assert.ok([...runs.values()].every((r) => !r.text.includes(OURS_SECRET)), "a githost token left the machine");
} finally {
  server.closeAllConnections();
  server.close();
  await stub.close();
}
