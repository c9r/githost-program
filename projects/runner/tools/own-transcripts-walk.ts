// An agent's transcript from a person's own machine, used for real against a served githost: the plugin's own
// Shipper and dock over githost's /mcp, the person's answer on githost's page, and who can read it after.
//
//   node own-transcripts-walk.ts <githost checkout, with every part of it and the web answer>
//
// It serves that githost itself (tests/api/system.ts), with people signed in as people are.
// The transcript is made up here. `$` is Claude Code's, reduced: its redact masks a password by its key, and its
// data rules are none. Prints what each step answered and the rows each use wrote; throws at the first that's wrong.
import assert from "node:assert/strict";
import { appendFileSync, mkdtempSync, openSync, readSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [checkout = ""] = process.argv.slice(2);
const at = (p: string): string => join(resolve(checkout), p);
const plugin = await import(at("plugins/githost/hooks/register.ts"));
const liveTs = await import(at("plugins/githost/test/live.ts"));
const rows = await import(at("tests/system/rows.ts"));

const kit = await import(at("tests/api/system.ts"));
const system = await kit.startSystem({
  tmp: mkdtempSync(join(tmpdir(), "walk-serve-")),
  port: 8799,
  token: "walk",
  env: { GITHOST_COUNT_SUBREQUESTS: "1" },
});
const base: string = system.base;
try {
  await walk();
} finally {
  await system.stop();
}

type Json = Record<string, unknown>;
async function walk(): Promise<void> {
async function http(
  method: string,
  path: string,
  o: { token?: string | undefined; cookie?: string; body?: unknown; form?: Record<string, string> } = {},
): Promise<{ status: number; text: string; json: Json; location: string | null }> {
  const r = await fetch(base + path, {
    method,
    redirect: "manual",
    headers: {
      origin: base,
      ...(o.token === undefined ? {} : { authorization: `Bearer ${o.token}` }),
      ...(o.cookie === undefined ? {} : { cookie: `githost_session=${o.cookie}` }),
      ...(o.body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(o.body !== undefined ? { body: JSON.stringify(o.body) } : o.form !== undefined ? { body: new URLSearchParams(o.form) } : {}),
  });
  const text = await r.text();
  let json: Json = {};
  try {
    json = JSON.parse(text) as Json;
  } catch {}
  return { status: r.status, text, json, location: r.headers.get("location") };
}
const say = (what: string, v: unknown): void => console.log(`${what}: ${typeof v === "string" ? v : JSON.stringify(v)}`);

const run = Date.now().toString(36);
interface Person {
  login: string;
  token: string;
  session: string;
}
const ada: Person = await system.person(`ada-${run}`);
const eve: Person = await system.person(`eve-${run}`);
const agent = async (of: { token: string }, name: string): Promise<{ login: string; token: string }> => {
  const a = await http("POST", "/api/v3/user/agents", { token: of.token, body: { name } });
  assert.equal(a.status, 201, a.text);
  return a.json as unknown as { login: string; token: string };
};
// Its maker is in its chain. Its sibling, another agent of the same person, and everyone else aren't.
const maker = await agent(ada, `lead-${run}`);
const bot = await agent(maker, `scout-${run}`);
const sibling = await agent(maker, `sibling-${run}`);
const apart = await agent(ada, `apart-${run}`);
const other = await agent(eve, `spy-${run}`);

// A repository the agent works in, which bea administers: access to it is no way into the transcript.
const bea: Person = await system.person(`bea-${run}`);
const REPO: string = await system.repo(ada, `work-${run}`);
await system.grant(REPO, ada, bot.login, "push");
await system.grant(REPO, ada, bea.login, "admin");
assert.equal((await http("GET", `/api/v3/repos/${REPO}`, { token: bea.token })).status, 200, "bea reads the repository");

// Claude Code's session, its transcript a real file that grows.
const SECRET = `ghp_${"A".repeat(20)}${"b".repeat(23)}.1.4242`;
const path = join(mkdtempSync(join(tmpdir(), "walk-")), "t.jsonl");
const write = (o: unknown): void => appendFileSync(path, JSON.stringify(o) + "\n");
const { host, client } = await liveTs.session(base, bot.token);
const calls: { name: string; text: string }[] = [];
const through = host.mcp.call;
host.mcp.call = async (server: string, name: string, args: Json) => {
  if (name === "append_transcript") calls.push({ name, text: String(args.text) });
  return await through(server, name, args);
};
host.fs.stat = async (p: string) => ({ size: statSync(p).size });
host.fs.read = async (p: string, o: { offset: number; length: number }) => {
  const b = Buffer.alloc(o.length);
  const n = readSync(openSync(p, "r"), b, 0, o.length, o.offset);
  return { base64: b.subarray(0, n).toString("base64") };
};
const conversation = crypto.randomUUID();
host.session.id = async () => conversation;
host.session.info = async () => ({ transcriptPath: path, dataRules: [] });
host.session.redact = async (t: string) => t.replace(/("password":\s*")[^"\\]+/g, "$1[REDACTED]").replace(/password=\S+/g, "password=[REDACTED]");

const measured: Record<string, unknown> = {};
const step = async <T>(name: string, f: () => Promise<T>): Promise<T> => {
  const since = await rows.traceNow(base);
  const r = await f();
  // The trace is written after the answer.
  await new Promise((ok) => setTimeout(ok, 1500));
  measured[name] = rows
    .summarize(await rows.readRows(base, since))
    .filter((s: { written: { total: number } }) => s.written.total > 0)
    .map((s: { key: string; uses: number; written: { total: number } }) => `${s.key} x${s.uses}: ${s.written.total} W`);
  return r;
};

/** Made-up words, found in an answer only if the transcript is. */
const MARK = `walkmark${run}`;
// As Claude Code writes them, or the page has nothing it knows how to show.
const turn = (type: "user" | "assistant", text: string): Json => ({
  type,
  uuid: crypto.randomUUID(),
  timestamp: new Date().toISOString(),
  message: { role: type, content: type === "user" ? text : [{ type: "text", text }] },
});
// As the session starts, before anything is said.
const start = await plugin.startHere(host);
assert.equal(start?.size, 0);
write(turn("user", `${MARK} token ${SECRET}`));
write(turn("assistant", `${MARK} said back`));
write({ turn: 2, login: { password: "hunter2" } });
const here = await step("begin", async () => await plugin.beginHere(host, start));
assert.ok(here !== undefined, "begun");
const { shipper, nativeId } = here;
for (const u of await rows.readRows(base))
  if (u.path === "/session/machine") console.log(`begin, by statement: ${JSON.stringify(u.top)} of ${String(u.written)} W, ${String(u.statements)} statements`);
const runs = async (token?: string) => await http("GET", `/api/v3/users/${encodeURIComponent(bot.login)}/sessions`, { token });
say("sessions, as its owner", (await runs(ada.token)).status);

await step("a turn's end, unasked", async () => await shipper.ship(nativeId));
assert.deepEqual(calls.map((c) => c.text), [""], "asked with no text, and nothing left the machine");
say("before an answer, sent", calls);

const home = await http("GET", "/", { cookie: ada.session });
assert.match(home.text, /Transcripts from/, "in Ready for you");
assert.doesNotMatch((await http("GET", "/", { cookie: eve.session })).text, /Transcripts from/);
const action = /action="(\/settings\/machines\/[^"]+)"/.exec(home.text)?.[1];
assert.ok(action !== undefined, "the question's form");
assert.equal((await http("POST", action, { cookie: eve.session, form: { answer: "githost" } })).status >= 400, true, "someone else's answer is refused");
await shipper.ship(nativeId);
assert.ok(calls.every((c) => c.text === ""), "and changes nothing");
const answered = await step("the person's answer", async () => await http("POST", action, { cookie: ada.session, form: { answer: "githost" } }));
say("the answer", [answered.status, answered.location]);

await step("a turn's end, sent", async () => await shipper.ship(nativeId));
write(turn("user", "and more"));
await step("the next turn's end", async () => await shipper.ship(nativeId));
assert.ok(!JSON.stringify(calls).includes(SECRET.slice(4, 47)) && !JSON.stringify(calls).includes("hunter2"), "scrubbed before it left");

const kept = (await shipper.kept(nativeId)) as { session: string };
const id = kept.session;
const REST = `/api/v3/users/${encodeURIComponent(bot.login)}/sessions/${id}/transcript?offset=0`;
const PAGE = `/agents/${bot.login}/sessions/${id}`;
const read = await http("GET", REST, { token: ada.token });
assert.equal(read.status, 200, read.text);
// A page ends where a stored part does, so the second turn's words are in the whole, not here.
assert.ok(read.text.includes(MARK) && !read.text.includes("hunter2") && !read.text.includes(SECRET.slice(4, 47)), "the first page, scrubbed");
const q = new URLSearchParams({ agent: bot.login, session: id });
const tool = async (token: string, save: boolean): Promise<{ status: string; text: string }> => {
  const c = await liveTs.session(base, token);
  const a = await c.client.callTool({ name: "transcript", arguments: { agent: bot.login, session: id, ...(save ? { save } : {}) } });
  await c.client.close();
  return { status: a.isError === true ? "refused" : "answered", text: JSON.stringify(a) };
};
const wrong: string[] = [];
const table: Record<string, Record<string, number | string>> = {};
for (const [who, reads, token, cookie] of [
  ["its owner", true, ada.token, ada.session],
  ["the agent itself", true, bot.token, undefined],
  ["its maker, in its chain", true, maker.token, undefined],
  ["its sibling, the same maker's", false, sibling.token, undefined],
  ["another agent of its owner's", false, apart.token, undefined],
  ["a person who administers its repository", false, bea.token, bea.session],
  ["a stranger", false, eve.token, eve.session],
  ["a stranger's agent", false, other.token, undefined],
  ["signed out", false, undefined, undefined],
] as const) {
  const row: Record<string, number | string> = {};
  const saw = (surface: string, status: number | string, text: string): void => {
    row[surface] = status;
    const got = text.includes(MARK);
    if (got !== reads && !(reads && surface === "mcp save")) wrong.push(`${who}, ${surface}: ${got ? "read it" : "didn't"} (${status})`);
    if (!reads && (status === 200 || status === 202 || status === "answered")) wrong.push(`${who}, ${surface}: answered ${status}`);
    if (reads && status !== 200 && status !== "answered") wrong.push(`${who}, ${surface}: refused ${status}`);
  };
  const page = await http("GET", REST, { token });
  saw("rest", page.status, page.text);
  // Put together whole on its queue first: 202 until then.
  let whole = await http("GET", REST.replace("/transcript?offset=0", "/transcript.jsonl"), { token });
  for (let i = 0; reads && whole.status === 202 && i < 30; i++) {
    await new Promise((ok) => setTimeout(ok, 1000));
    whole = await http("GET", REST.replace("/transcript?offset=0", "/transcript.jsonl"), { token });
  }
  saw("rest whole", whole.status, whole.text);
  if (reads && !(whole.text.includes("and more") && !whole.text.includes("hunter2") && !whole.text.includes(SECRET.slice(4, 47)))) wrong.push(`${who}, rest whole: not both turns, scrubbed`);
  if (token !== undefined)
    for (const save of [false, true]) {
      const t = await tool(token, save);
      saw(save ? "mcp save" : "mcp", t.status, t.text);
    }
  if (token === undefined || cookie !== undefined) {
    const as = cookie === undefined ? {} : { cookie };
    const shown = await http("GET", PAGE, as);
    saw("page", shown.status, shown.text);
    const chunk = await http("GET", `/-/read/transcript?${q}`, as);
    saw("page's transcript", chunk.status, chunk.text);
    const tick = await http("GET", `/-/read/session?${q}`, as);
    row["page's state"] = tick.status;
    if (!reads && tick.status === 200) wrong.push(`${who}, page's state: answered 200`);
  }
  table[who] = row;
}
console.log("who reads it, by surface");
console.log(JSON.stringify(table, null, 1));

await step("the session's end", async () => {
  await shipper.ended(nativeId);
  await shipper.ship(nativeId);
});
const own = await shipper.kept(nativeId);
if (own === undefined || !(await shipper.sent(nativeId, own)).done) wrong.push("the end: not closed");
console.log("rows written, by use");
console.log(JSON.stringify(measured, null, 1));
await client.close();
assert.deepEqual(wrong, [], "who reads it");
console.log("walk: ok");
}
