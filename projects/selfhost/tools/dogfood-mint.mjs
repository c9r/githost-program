#!/usr/bin/env node
// dogfood-mint.mjs: lead staffs dogfood from its own sandbox, with no one outside it per agent.
//
//   node dogfood-mint.mjs <worker> [--maintainer] [--days N]   at spawn: make the worker an agent of
//        org `program` (a Bot the org owns), in team `agents` (or `maintainers`), and print a
//        fine-grained token for its brief: program/githost only; contents, pull requests and
//        issues write; checks, actions and metadata read; expiring in N days (7).
//   node dogfood-mint.mjs --renew <worker> [--days N]          end the worker's dogfood tokens and
//        mint a fresh one (a long-lived worker, every week).
//   node dogfood-mint.mjs --revoke <worker>                    at retire: every token it has ends
//        (POST /api/v3/orgs/program/agents/<worker>/restore undoes it).
//   node dogfood-mint.mjs --list [--reports a,b,c]             the org's agents; flags strays: no
//        live token, or (with --reports, lead's current reports) not among them. Prints the
//        --revoke line for each.
//
// The token lands in the brief, so in two transcripts; it's kept worth little there: one
// repository, can't mint, rotate or widen itself, expires in a week, lead revokes it at retire.
// The worker passes it to dogfood-join.mjs on stdin, never in argv (process lists, history), and
// never echoes it. When platform's V2-1 lands (an agent creating agents with narrowed grants,
// provenance chained), this switches to POST /user/agents with a grant, so workers are lead's,
// under the owner (LANDING-ON-GITHOST.md, "Staffing").
//
// Authenticated as lead: an owner of org `program` with a full-access token, which
// dogfood-setup.mjs put in lead's own folder (<lead's folder>/.githost/token): found by walking
// up from the current directory, or DOGFOOD_TOKEN_FILE. The instance: DOGFOOD_URL
// (http://127.0.0.1:7800). Node built-ins only. selfhost (selfhost-lead), 2026-12-12.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ORG = "program";
const REPO = "program/githost";
const TOKEN_NAME = "dogfood";
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const args = process.argv.slice(2);
const flag = (k) => args.includes(k);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const valued = new Set(["--days", "--reports", "--renew", "--revoke"]);
const positional = args.filter((a, i) => !a.startsWith("--") && !valued.has(args[i - 1]));
const days = Number(opt("--days") ?? 7);
const url = (process.env.DOGFOOD_URL ?? "http://127.0.0.1:7800").replace(/\/$/, "");
const USAGE = "usage: node dogfood-mint.mjs <worker> [--maintainer] [--days N] | --renew <worker> | --revoke <worker> | --list [--reports a,b]";

function die(s) {
  console.error(`dogfood-mint: ${s}`);
  process.exit(1);
}
if (!(days > 0 && days <= 365)) die("--days must be 1 to 365");
const checkName = (w) => (w && LOGIN.test(w) ? w : die(USAGE));

function tokenFile() {
  if (process.env.DOGFOOD_TOKEN_FILE) return process.env.DOGFOOD_TOKEN_FILE;
  for (let d = resolve(process.cwd()), i = 0; i < 4; d = dirname(d), i++) if (existsSync(join(d, ".githost/token"))) return join(d, ".githost/token");
  die("no .githost/token above this directory (lead's, from dogfood-setup.mjs); set DOGFOOD_TOKEN_FILE");
}
const token = readFileSync(tokenFile(), "utf8").trim();

async function api(method, path, body, ok = [200, 201, 204]) {
  const r = await fetch(url + path, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  if (!ok.includes(r.status)) die(`${method} ${path} → ${r.status} ${text.slice(0, 300)}`);
  return { status: r.status, json: text ? JSON.parse(text) : null };
}

const live = (t) => !t.revoked_at && (!t.expires_at || Date.parse(t.expires_at) > Date.now());
const tokensOf = async (w) => (await api("GET", `/api/v3/users/${w}/tokens`)).json;

async function mint(worker) {
  const t = (
    await api("POST", `/api/v3/users/${worker}/tokens`, {
      name: TOKEN_NAME,
      permissions: { contents: "write", pull_requests: "write", issues: "write", checks: "read", actions: "read", metadata: "read" },
      repositories: [REPO],
      expires_at: new Date(Date.now() + days * 86400e3).toISOString(),
    })
  ).json;
  console.log(`For ${worker}'s brief (${REPO} only, expires ${t.expires_at.slice(0, 10)}). Tell the worker to run this once and never to echo the token:`);
  console.log(`  node <your checkout>/projects/selfhost/tools/dogfood-join.mjs ${worker} <<'TOKEN'\n${t.token}\nTOKEN`);
}

const me = (await api("GET", "/api/me")).json;
if (me.admin) die("this is an administrator's token: use lead's own (an org owner), not the instance's");

if (flag("--list")) {
  const reports = opt("--reports") ? new Set(opt("--reports").split(",").map((s) => s.toLowerCase())) : null;
  let strays = 0;
  for (let page = 1; ; page++) {
    const agents = (await api("GET", `/api/v3/orgs/${ORG}/agents?per_page=100&page=${page}`)).json;
    for (const a of agents) {
      if (a.revoked || a.suspended_at) continue;
      const n = (await tokensOf(a.login)).filter(live).length;
      const why = [n ? null : "no live token", reports && !reports.has(a.login.toLowerCase()) ? "not a current report" : null].filter(Boolean);
      console.log(`${a.login}\t${n} live token(s)${why.length ? `\tSTRAY: ${why.join(", ")}\tnode dogfood-mint.mjs --revoke ${a.login}` : ""}`);
      strays += why.length ? 1 : 0;
    }
    if (agents.length < 100) break;
  }
  console.log(`dogfood-mint: ${strays} stray(s)`);
} else if (opt("--revoke")) {
  const w = checkName(opt("--revoke"));
  await api("DELETE", `/api/v3/orgs/${ORG}/agents/${w}`);
  console.log(`dogfood-mint: ${w} revoked (every token ended)`);
} else if (opt("--renew")) {
  const w = checkName(opt("--renew"));
  for (const t of (await tokensOf(w)).filter((t) => live(t) && t.name === TOKEN_NAME)) await api("DELETE", `/api/v3/users/${w}/tokens/${t.id}`);
  await mint(w);
} else {
  const worker = checkName(positional[0]);
  const team = flag("--maintainer") ? "maintainers" : "agents";
  const made = await api("POST", `/api/v3/orgs/${ORG}/agents`, { login: worker }, [201, 422]);
  if (made.status === 422) {
    const a = await api("GET", `/api/v3/users/${worker}`, null, [200, 404]);
    if (a.status !== 200 || a.json?.type !== "Bot" || String(a.json?.agent_owner?.login ?? "").toLowerCase() !== ORG)
      die(`${worker} exists and isn't an agent of ${ORG}: ${made.json?.message ?? ""}`);
    console.error(`dogfood-mint: ${worker} is already an agent of ${ORG} (use --renew for a fresh token)`);
  }
  // An agent the org owns joins at once (no invitation: api/v3-invitations.ts inviteMemberOrAdd).
  const mem = (await api("PUT", `/api/v3/orgs/${ORG}/memberships/${worker}`, { role: "member" })).json;
  if (mem?.state !== "active") die(`${worker}'s membership of ${ORG} is ${mem?.state}, not active`);
  await api("PUT", `/api/orgs/${ORG}/teams/${team}/members/${worker}`);
  await mint(worker);
}
