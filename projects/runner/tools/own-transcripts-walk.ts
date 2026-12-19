// An agent's transcript from a person's own machine, used for real against a served githost: the plugin's own
// Shipper and dock over githost's /mcp, the person's answer on githost's page, and who can read it after.
//
//   (in a githost checkout) GITHOST_COUNT_SUBREQUESTS=1 ACCEPTANCE_TOKEN=t PORT=8799 node scripts/serve-system.ts
//   node own-transcripts-walk.ts <githost checkout> http://127.0.0.1:8799 t
//
// The transcript is made up here. `$` is Claude Code's, reduced: its redact masks a password by its key, and its
// data rules are none. Prints what each step answered and the rows each use wrote; throws at the first that's wrong.
import assert from "node:assert/strict";
import { appendFileSync, mkdtempSync, openSync, readSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [checkout = "", base = "", admin = ""] = process.argv.slice(2);
const at = (p: string): string => join(resolve(checkout), p);
const plugin = await import(at("plugins/githost/hooks/register.ts"));
const liveTs = await import(at("plugins/githost/test/live.ts"));
const rows = await import(at("tests/system/rows.ts"));

type Json = Record<string, unknown>;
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
  name: string;
  token: string;
  session: string;
}
const person = async (name: string): Promise<Person> => {
  const r = await http("POST", "/acceptance/agents", { token: admin, body: { name: `${name}-${run}`, kind: "user" } });
  assert.ok(r.status < 300, `${name}: ${r.status} ${r.text}`);
  return r.json as unknown as Person;
};
const ada = await person("ada");
const eve = await person("eve");
const agent = async (of: Person, name: string): Promise<{ login: string; token: string }> => {
  const r = await http("POST", "/api/v3/user/agents", { token: of.token, body: { name } });
  assert.equal(r.status, 201, r.text);
  return r.json as unknown as { login: string; token: string };
};
const bot = await agent(ada, `scout-${run}`);
const other = await agent(eve, `spy-${run}`);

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
host.session.id = async () => crypto.randomUUID();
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

write({ turn: 1, said: `token ${SECRET}` });
write({ turn: 2, login: { password: "hunter2" } });
const here = await step("begin", async () => await plugin.beginHere(host));
assert.ok(here !== undefined, "begun");
const { shipper, nativeId } = here;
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
write({ turn: 3, said: "more" });
await step("the next turn's end", async () => await shipper.ship(nativeId));
assert.ok(!JSON.stringify(calls).includes(SECRET.slice(4, 47)) && !JSON.stringify(calls).includes("hunter2"), "scrubbed before it left");

const kept = (await shipper.kept(nativeId)) as { session: string };
const id = kept.session;
const REST = `/api/v3/users/${encodeURIComponent(bot.login)}/sessions/${id}/transcript?offset=0`;
const PAGE = `/agents/${bot.login}/sessions/${id}`;
const read = await http("GET", REST, { token: ada.token });
assert.equal(read.status, 200, read.text);
assert.ok(read.text.includes("more") && !read.text.includes("hunter2"));
const tool = async (token: string): Promise<unknown> => {
  const s = await liveTs.session(base, token);
  const r = await s.client.callTool({ name: "transcript", arguments: { agent: bot.login, session: id } });
  await s.client.close();
  return { isError: r.isError === true, says: JSON.stringify(r.content).slice(0, 120) };
};
const table: Record<string, unknown> = {};
for (const [who, token, cookie] of [
  ["its owner", ada.token, ada.session],
  ["a stranger", eve.token, eve.session],
  ["a stranger's agent", other.token, undefined],
  ["the acceptance token", admin, undefined],
  ["signed out", undefined, undefined],
] as const)
  table[who] = {
    rest: (await http("GET", REST, { token })).status,
    whole: (await http("GET", REST.replace("/transcript?offset=0", "/transcript.jsonl"), { token })).status,
    page: cookie === undefined && token !== undefined ? "-" : (await http("GET", PAGE, cookie === undefined ? {} : { cookie })).status,
    mcp: token === undefined || token === admin ? "-" : await tool(token),
  };
console.log(JSON.stringify(table, null, 1));

await step("the session's end", async () => {
  await shipper.ended(nativeId);
  await shipper.ship(nativeId);
});
assert.equal(await shipper.kept(nativeId), undefined, "closed and let go");
console.log("rows written, by use");
console.log(JSON.stringify(measured, null, 1));
await client.close();
for (const who of ["a stranger", "a stranger's agent", "signed out"]) {
  const t = table[who] as { rest: number; whole: number; page: unknown };
  assert.ok([404, 401].includes(t.rest) && [404, 401].includes(t.whole), `${who} on REST`);
  assert.notEqual(t.page, 200, `${who} on the page`);
}
console.log("walk: ok");
