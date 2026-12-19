// A person acting through a named token (githost/githost#112, main 8d2291de8a or later; branches.md row 10):
// what ines writes with a token named "build-bot" says "ines via build-bot", as GitHub's
// performed_via_github_app, on an issue, a comment and a review, over REST and the page (GraphQL has no field
// for it); a message says it as `via` when sent with a full-access token, made only on Settings › Tokens, since
// a fine-grained token can't send one; what she does with gh's device-flow token, which is her own hands, says
// nothing; and a token's name is refused with a "/", over 100 characters, or with an invisible character. Tokens for ines (a web session) come first
// (agent-kit.ts). `NAME=` names the run.
import { B, check, done, part, rest, say, short, tokenOf, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-via-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`;
const VIA = `build-bot-${N.replace(/[^a-z0-9]/g, "")}`;
const session = tokenOf("ines");
const as = async (token: string, method: string, path: string, body?: unknown) => {
  await new Promise((r) => setTimeout(r, 500));
  const r = await fetch(`${B}${path}`, { method, headers: { authorization: `Bearer ${token}`, accept: "application/json", "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  let json: any = t;
  try { json = JSON.parse(t); } catch { /* text */ }
  return { status: r.status, json };
};
const page = async (path: string) => (await (await fetch(B + path, { headers: { cookie: `githost_session=${session}` } })).text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ");
let named = "", full = "", device = "", pull = 0;
const FULL = `${VIA}-full`;

await part("setup", async () => {
  check("made the repository", (await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: false, auto_init: true })).status === 201);
  const t = await rest("ines", "POST", "/api/v3/user/tokens", { name: VIA, permissions: { issues: "write", pull_requests: "write", contents: "write", metadata: "read" }, repositories: [R] });
  named = String(t.json?.token ?? "");
  check(`made a token named "${VIA}"`, t.status === 201 && named !== "", short({ status: t.status, name: t.json?.name }, 200));
  // gh's device flow, as gh runs it: a code, ines approving it on /login/device, the token taken once.
  const form = (f: Record<string, string>) => new URLSearchParams(f).toString();
  const code = await (await fetch(`${B}/login/device/code`, { method: "POST", headers: { accept: "application/json", "content-type": "application/x-www-form-urlencoded" }, body: form({ client_id: "178c6fc778ccc68e1d6a", scope: "repo read:org" }) })).json();
  const approve = await fetch(`${B}/login/device`, { method: "POST", redirect: "manual", headers: { cookie: `githost_session=${session}`, origin: B, "content-type": "application/x-www-form-urlencoded" }, body: form({ action: "approve", code: String(code.user_code), repositories: "all", repos: "" }) });
  const took = await (await fetch(`${B}/login/oauth/access_token`, { method: "POST", headers: { accept: "application/json", "content-type": "application/x-www-form-urlencoded" }, body: form({ client_id: "178c6fc778ccc68e1d6a", device_code: String(code.device_code), grant_type: "urn:ietf:params:oauth:grant-type:device_code" }) })).json();
  device = String(took.access_token ?? "");
  check("gh's device flow gave a token", device !== "", { approved: approve.status, error: took.error, user_code: code.user_code !== undefined });
  // A full-access token, made as a person makes one: on Settings › Tokens, signed in.
  const fp = await fetch(`${B}/settings/tokens`, { method: "POST", redirect: "manual", headers: { cookie: `githost_session=${session}`, origin: B, "content-type": "application/x-www-form-urlencoded" }, body: form({ action: "create", name: FULL, access: "full", expires: "7" }) });
  full = (await fp.text()).match(/id="new-token"[\s\S]{0,600}?value="([^"]+)"/)?.[1] ?? "";
  check(`made a full-access token named "${FULL}" on Settings › Tokens`, full !== "", fp.status);
  const ag = await rest("ines", "POST", "/api/v3/user/agents", { name: `${N}-agent`, grant: { permissions: { issues: "read" }, repositories: [R] } });
  check("made an agent to message", ag.status === 201, ag.status);
  const main = (await rest("ines", "GET", `/api/v3/repos/${R}/git/ref/heads/main`)).json?.object?.sha;
  await rest("ines", "POST", `/api/v3/repos/${R}/git/refs`, { ref: "refs/heads/change", sha: main });
  await rest("ines", "PUT", `/api/v3/repos/${R}/contents/NOTE.md`, { message: "A note", content: Buffer.from("A note.\n").toString("base64"), branch: "change" });
  pull = (await rest("ines", "POST", `/api/v3/repos/${R}/pulls`, { title: "A change to review", head: "change", base: "main" })).json?.number;
});

const via = (x: any) => x?.performed_via_github_app;
for (const [who, token, expect] of [["the named token", () => named, true], ["gh's device-flow token", () => device, false]] as const) {
  await part(`as ines, through ${who}`, async () => {
    const t = token();
    const i = await as(t, "POST", `/api/v3/repos/${R}/issues`, { title: `Opened through ${who}` });
    const c = await as(t, "POST", `/api/v3/repos/${R}/issues/${i.json?.number}/comments`, { body: `A comment through ${who}.` });
    const v = await as(t, "POST", `/api/v3/repos/${R}/pulls/${pull}/reviews`, { event: "COMMENT", body: `A review through ${who}.` });
    for (const [what, r, path] of [["issue", i, `/api/v3/repos/${R}/issues/${i.json?.number}`], ["comment", c, `/api/v3/repos/${R}/issues/comments/${c.json?.id}`], ["review", v, `/api/v3/repos/${R}/pulls/${pull}/reviews/${v.json?.id}`]] as const) {
      const read = (await rest("ines", "GET", path)).json;
      const app = via(read);
      if (expect) check(`REST: the ${what} carries performed_via_github_app named "${VIA}", owned by ines`, [200, 201].includes(r.status) && app?.name === VIA && app?.owner?.login === "ines", { made: r.status, app: short(app && { id: app.id, slug: app.slug, name: app.name, owner: app.owner?.login, permissions: app.permissions }, 300) });
      else check(`REST: the ${what} carries no performed_via_github_app`, [200, 201].includes(r.status) && (app === null || app === undefined), { made: r.status, app: short(app, 200) });
    }
    const m = await as(t, "POST", `/api/v3/users/ines/${N}-agent/messages`, { text: `A message through ${who}.` });
    check(`a message through ${who} is refused (403): sending needs a session or a full-access token`, m.status === 403, short(m.json?.message ?? m.json, 200));
    check("  and the refusal doesn't call the token fine-grained unless it is", m.status === 403 && (expect || !/fine-grained/i.test(String(m.json?.message ?? ""))), short(m.json?.message, 200));
    const p = await page(`/${R}/issues/${i.json?.number}`);
    const line = p.match(/ines (via [^ ]+ )?opened this/)?.[0] ?? p.match(/.{0,40}ines via .{0,60}/)?.[0] ?? "";
    if (expect) check(`the page says "ines via ${VIA}"`, p.includes(`ines via ${VIA}`), short(line, 200));
    else check("the page says nothing of a program", !/ines via /.test(p), short(line, 200));
    if (expect) {
      const g = await rest("ines", "POST", "/api/graphql", { query: `query{__type(name:"Issue"){fields{name}}}` });
      say("  GraphQL: Issue's fields that name a program:", short((g.json?.data?.__type?.fields ?? []).map((f: any) => f.name).filter((n: string) => /via|app/i.test(n)), 200));
      const app = (await as(t, "GET", `/api/v3/apps/${via((await rest("ines", "GET", `/api/v3/repos/${R}/issues/${i.json?.number}`)).json)?.slug}`)).json;
      check("GET /apps/{slug} answers the same app", app?.name === VIA, short(app, 200));
    }
  });
}

await part("a message to ines's agent", async () => {
  for (const [who, send, expect] of [[`a full-access token named "${FULL}"`, (text: string) => as(full, "POST", `/api/v3/users/ines/${N}-agent/messages`, { text }), FULL], ["her session", (text: string) => rest("ines", "POST", `/api/v3/users/ines/${N}-agent/messages`, { text }), null]] as const) {
    const words = `A message through ${who}, ${Date.now()}.`;
    const m = await send(words);
    await new Promise((r) => setTimeout(r, 2000));
    const ev = ((await rest("ines", "GET", `/api/v3/users/ines/${N}-agent/timeline?kinds=message`)).json?.events ?? []).find((e: any) => e.text === words);
    const detail = { sent: m.status, from: ev?.from?.login ?? ev?.from, via: ev?.via };
    if (expect) check(`through ${who}, the agent's timeline says via "${expect}"`, m.status === 201 && ev?.via === expect, detail);
    else check(`through ${who}, the agent's timeline has no via`, m.status === 201 && ev !== undefined && (ev.via === null || ev.via === undefined), detail);
  }
});

await part("a token's name", async () => {
  for (const [what, name] of [["with a /", "build/bot"], ["over 100 characters", "b".repeat(101)], ["with an invisible character", "build​bot"], ["with a zero-width non-joiner", "build‌bot"], ["with a word joiner", "build⁠bot"], ["with a byte-order mark", "build﻿bot"], ["with a soft hyphen", "build­bot"], ["with an emoji joined by a zero-width joiner", "build-👩‍💻"], ["with a direction mark", "build‮bot"], ["empty", ""]] as const) {
    const r = await rest("ines", "POST", "/api/v3/user/tokens", { name, permissions: { issues: "read" }, repositories: [R] });
    check(`a name ${what} is refused (422)`, r.status === 422, short(r.json?.message ?? r.json, 200));
    if (r.status === 201) await rest("ines", "DELETE", `/api/v3/user/tokens/${r.json?.id}`);
  }
  const rocket = await rest("ines", "POST", "/api/v3/user/tokens", { name: "build-🚀", permissions: { issues: "read" }, repositories: [R] });
  check("a name with a plain emoji is taken", rocket.status === 201, rocket.status);
  if (rocket.status === 201) await rest("ines", "DELETE", `/api/v3/user/tokens/${rocket.json?.id}`);
  const ok = await rest("ines", "POST", "/api/v3/user/tokens", { name: "b".repeat(100), permissions: { issues: "read" }, repositories: [R] });
  check("a name of exactly 100 characters is taken", ok.status === 201, ok.status);
  if (ok.status === 201) await rest("ines", "DELETE", `/api/v3/user/tokens/${ok.json?.id}`);
});

await part("cleanup", async () => {
  const list = (await rest("ines", "GET", "/api/v3/user/tokens")).json;
  for (const t of Array.isArray(list) ? list.filter((t: any) => (t.name === VIA || t.name === FULL) && !t.revoked_at) : []) await rest("ines", "DELETE", `/api/v3/user/tokens/${t.id}`);
  await tool("ines", "retire_agent", { agent: `ines/${N}-agent` }, 80);
  say("  the named tokens revoked, the agent retired; the device token ends on its own");
});
done();
