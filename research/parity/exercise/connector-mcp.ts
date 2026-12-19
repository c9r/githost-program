// A connected app's view of a project, and Mark seen, as a 2026-07-28 client with no session: ines connects
// the app by OAuth, as docs/using/connect.md says. The app's own document is served here and reached through
// GITHOST_TEST_RECEIVERS=1, so a run depends on that switch. Tokens for ines come first: see agent-kit.ts.
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { B, check, done, part, rest, say, short, tokenOf, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-connect-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`;
let base = "";
const server = createServer((req, res) => { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ client_id: `${base}/client.json`, client_name: "Parity check", redirect_uris: [`${base}/callback`], token_endpoint_auth_method: "none" })); });
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
base = `https://r${(server.address() as { port: number }).port}.receiver.test`;
let access = "", refresh = "";

const as2026 = async (method: string, params: Record<string, unknown>, ui = true) => {
  const r = await fetch(`${B}/mcp`, {
    method: "POST",
    headers: { authorization: `Bearer ${access}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2026-07-28", "mcp-method": method, ...(typeof params.name === "string" ? { "mcp-name": params.name } : {}) },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": ui ? { extensions: { "io.modelcontextprotocol/ui": {} } } : {} } } }),
  });
  const t = await r.text();
  const line = t.split("\n").find((l) => l.startsWith("data:"));
  check(`${method} gives no session id`, r.headers.get("mcp-session-id") === null);
  return JSON.parse(line ? line.slice(5) : t);
};
const show = async () => { const r = await as2026("tools/call", { name: "show_project", arguments: { repo: R, project: "projects/alpha" } }); say("  show_project:", r.result?.isError ? "ERROR" : "", short(r.result?.content?.[0]?.text ?? r, 300)); return r.result?.structuredContent; };

await part("connect", async () => {
  const meta = await (await fetch(`${B}/.well-known/oauth-protected-resource/mcp`)).json();
  const v = randomBytes(32).toString("base64url");
  const q = new URLSearchParams({ response_type: "code", client_id: `${base}/client.json`, redirect_uri: `${base}/callback`, code_challenge: createHash("sha256").update(v).digest("base64url"), code_challenge_method: "S256", state: "s", scope: "mcp offline_access", resource: meta.resource });
  const a = await fetch(`${B}/oauth/authorize?${q}`, { redirect: "manual" });
  const at = new URL(a.headers.get("location") ?? "/none", B);
  check("authorize leads to the consent page", a.status === 303 && at.pathname === "/connect", a.status === 303 ? at.pathname : `${a.status} ${(await a.text()).slice(0, 200)}`);
  const headers = { cookie: `githost_session=${tokenOf("ines")}`, origin: B, "content-type": "application/x-www-form-urlencoded" };
  const page = await (await fetch(at, { headers })).text();
  check("the page names the app", page.includes("Parity check"));
  const ok = await fetch(at, { method: "POST", redirect: "manual", headers, body: new URLSearchParams({ req: at.searchParams.get("req") ?? "", action: "approve" }) });
  const code = new URL(ok.headers.get("location") ?? "http://x/").searchParams.get("code") ?? "";
  const t = await (await fetch(`${B}/oauth/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, code_verifier: v, client_id: `${base}/client.json`, redirect_uri: `${base}/callback`, resource: meta.resource }) })).json();
  access = t.access_token ?? ""; refresh = t.refresh_token ?? "";
  check("connected", access !== "", Object.keys(t));
});
await part("a project, shown and marked seen, with no session", async () => {
  await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true });
  const c = await tool("ines", "commit_files", { repo: R, branch: "main", message: "A project", edits: [
    { path: ".githost/config", content: "status: STATUS.md\nplan: PLAN.md\nprojects: [projects/]\nissues: issues/\n", base: null },
    { path: "projects/alpha/STATUS.md", content: "# Alpha\n\nAlpha is measuring.\n", base: null },
    { path: "projects/alpha/PLAN.md", content: "# Plan\n\n## Measure\n\nFirst.\n", base: null }] }, 120);
  check("made the project", !c.error);
  await new Promise((r) => setTimeout(r, 4000));
  const plain = await as2026("tools/list", {}, false);
  const ui = await as2026("tools/list", {});
  const views = (l: any) => l.result.tools.map((t: any) => t.name).filter((n: string) => /^(show_|view_)/.test(n));
  check("the views are listed only for a client that draws them", views(plain).length === 0 && views(ui).includes("view_mark_seen"), { plain: views(plain), ui: views(ui) });
  const p = await show();
  check("shown, with something new and a mark to pass back", p?.changed?.length > 0 && p.seen_at === null && p.mark_seen !== null, { changed: p?.changed, seen_at: p?.seen_at, mark_seen: p?.mark_seen });
  check("showing it marks nothing", (await show())?.seen_at === null);
  const bad = await as2026("tools/call", { name: "view_mark_seen", arguments: { thing: "feed", at: 1 } });
  check("only a project's marker moves", bad.result?.isError === true, bad.result?.content?.[0]?.text);
  const old = await as2026("tools/call", { name: "view_mark_seen", arguments: { binding: "x" } });
  check("the old binding is refused", old.result?.isError === true || old.error !== undefined);
  const m = await as2026("tools/call", { name: "view_mark_seen", arguments: p.mark_seen });
  check("marked seen", m.result?.isError !== true && m.result?.structuredContent?.seen === true, m.result?.content?.[0]?.text);
  const after = await show();
  check("nothing new since", typeof after?.seen_at === "string" && after.changed.length === 0, { seen_at: after?.seen_at, changed: after?.changed });
  await tool("ines", "commit_files", { repo: R, branch: "main", message: "Alpha moves on", edits: [{ path: "projects/alpha/NOTES.md", content: "More.\n", base: null }] }, 100);
  await new Promise((r) => setTimeout(r, 4000));
  const next = await show();
  check("a later change is new, and only that", next?.changed?.length === 1, next?.changed);
});
// END=person ends the connection as its person does, in Settings › Connections; otherwise the app gives back
// its own token (OAuth's revocation, RFC 7009, githost/githost#299).
const byApp = process.env.END !== "person";
await part(byApp ? "disconnect, as the app does it" : "disconnect, as a person does it", async () => {
  const works = async () => (await fetch(`${B}/mcp`, { method: "POST", headers: { authorization: `Bearer ${access}`, "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) })).status;
  const cookie = `githost_session=${tokenOf("ines")}`;
  // This run's connection, by the host its client is served from: other runs may have left their own.
  const host = new URL(base).host;
  const listed = async () => (await (await fetch(`${B}/settings/connections`, { headers: { cookie } })).text()).includes(host);
  if (byApp) {
    const meta = await (await fetch(`${B}/.well-known/oauth-authorization-server`)).json();
    check("the metadata names a revocation_endpoint", typeof meta.revocation_endpoint === "string", meta.revocation_endpoint);
    const revoke = (token: string) => fetch(meta.revocation_endpoint ?? `${B}/oauth/revoke`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token, client_id: `${base}/client.json` }) });
    check("a token it never had answers 200", (await revoke("not-a-token")).status === 200);
    check("listed before", await listed());
    const app = await revoke(refresh || access);
    check(`giving back its ${refresh ? "refresh" : "access"} token answers 200`, app.status === 200, app.status);
    check("the access token no longer works", (await works()) === 401);
    check("and this run's connection is gone from the list", !(await listed()));
    check("giving it back again answers 200", (await revoke(refresh || access)).status === 200);
    return;
  }
  const list = await (await fetch(`${B}/settings/connections`, { headers: { cookie } })).text();
  const at = list.indexOf(host);
  const id = /[?&]confirm=revoke&amp;id=([^"&]+)/.exec(list.slice(at))?.[1] ?? /[?&]id=([^"&]+)/.exec(list.slice(at))?.[1];
  check("Settings › Connections lists the app, with End…", at >= 0 && id !== undefined, at < 0 ? "not listed" : undefined);
  if (id === undefined) return;
  const end = await fetch(`${B}/settings/connections`, { method: "POST", redirect: "manual", headers: { cookie, origin: B, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ action: "revoke", id: decodeURIComponent(id) }) });
  say("  ended:", end.status, decodeURIComponent(end.headers.get("location") ?? "").replaceAll("+", " "));
  check("the app's token no longer works", (await works()) === 401);
  check("and this run's connection is gone from the list", !(await listed()));
});
server.close();
done();
