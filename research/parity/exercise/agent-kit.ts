// What the agent checks share: REST, GraphQL and MCP as any number of callers at once, each by its own
// token, kept in $TMPDIR/use/ (one file a caller, never committed). MCP is called as a 2026-07-28 client,
// with no session, unless `handshake` is asked for.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

export const B = process.env.BASE ?? "http://127.0.0.1:8811";
const DIR = `${process.env.TMPDIR}/use`;
const PACE = Number(process.env.PACE ?? 1500);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A caller's token: a person's from githost's scripts/demo-signin.ts, an agent's as it was made. */
export const tokenOf = (who: string): string => readFileSync(`${DIR}/${who}.txt`, "utf8").trim().replace(/^githost_session=/, "");
export const keep = (who: string, token: string) => writeFileSync(`${DIR}/${who}.txt`, token, { mode: 0o600 });
export const has = (who: string) => existsSync(`${DIR}/${who}.txt`);

export const say = (...a: unknown[]) => console.log(...a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))));
export const short = (x: unknown, n = 500) => (typeof x === "string" ? x : JSON.stringify(x) ?? "").replace(/\s+/g, " ").slice(0, n);

export async function rest(who: string | null, method: string, path: string, body?: unknown) {
  if (method !== "GET") await sleep(PACE);
  const r = await fetch(B + path, {
    method,
    headers: { ...(who === null ? {} : { authorization: `Bearer ${tokenOf(who)}` }), accept: "application/json", "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await r.text();
  let json: any = text;
  try { json = JSON.parse(text); } catch {}
  return { status: r.status, json, headers: r.headers };
}
export const gql = async (who: string, query: string, variables: unknown = {}) => (await rest(who, "POST", "/api/graphql", { query, variables })).json;

const PROTOCOL = "2026-07-28";
export async function rpc(who: string, method: string, params: Record<string, unknown>) {
  const r = await fetch(B + "/mcp", {
    method: "POST",
    headers: {
      authorization: `Bearer ${tokenOf(who)}`, "content-type": "application/json", accept: "application/json, text/event-stream",
      "mcp-protocol-version": PROTOCOL, "mcp-method": method, ...(typeof params.name === "string" ? { "mcp-name": params.name } : {}),
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: { "io.modelcontextprotocol/protocolVersion": PROTOCOL, "io.modelcontextprotocol/clientInfo": { name: "parity", version: "0" }, "io.modelcontextprotocol/clientCapabilities": {} } } }),
  });
  const t = await r.text();
  const line = t.split("\n").find((l) => l.startsWith("data:"));
  try { return JSON.parse(line ? line.slice(5) : t); } catch { return { status: r.status, raw: t.slice(0, 400) }; }
}
/** A tool called: whether it's an error, its fields, and its words. */
export async function tool(who: string, name: string, args: Record<string, unknown>, n = 600) {
  const r = await rpc(who, "tools/call", { name, arguments: args });
  const text = r.result?.content?.map((x: any) => x.text).join("\n") ?? JSON.stringify(r.error ?? r);
  const out = { error: r.result === undefined || r.result.isError === true, data: r.result?.structuredContent ?? {}, text };
  const shown = Object.fromEntries(Object.entries(args).map(([k, v]) => [k, typeof v === "string" ? v.slice(0, 60) : v]));
  say(`  ${who}: ${name} ${JSON.stringify(shown)} -> ${out.error ? "ERROR " : ""}${short(text, n)}`);
  return out;
}

let bad = 0;
export const check = (what: string, ok: boolean, seen?: unknown) => { if (!ok) bad++; say(`${ok ? "ok  " : "FAIL"} ${what}${seen === undefined ? "" : ` | ${short(seen)}`}`); };
export const part = async (what: string, f: () => Promise<void>) => { say(`\n== ${what}`); try { await f(); } catch (e) { bad++; say("STOPPED:", String((e as Error).stack ?? e).slice(0, 500)); } };
export const done = () => say(`\n${bad === 0 ? "nothing failed" : `${bad} failed`}`);
