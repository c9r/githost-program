#!/usr/bin/env node
// dogfood-mint.ts: lead staffs dogfood from its own sandbox, with no one outside it per agent.
//
//   node dogfood-mint.ts <worker> [--maintainer] [--days N]   at spawn: lead makes the worker, an
//        agent of its own (its creator lead, its chain lead and the owner; githost v0.4.0 or
//        later), granted githost/program (the program's record) only, with contents, pull
//        requests and issues write and metadata read; adds it to org `githost`, team `agents`
//        (or `maintainers`); and prints a token for its brief within that grant, expiring in N
//        days (7).
//   node dogfood-mint.ts --renew <worker> [--days N]          end the worker's dogfood tokens and
//        mint a fresh one (a long-lived worker, every week).
//   node dogfood-mint.ts --revoke <worker>                    at retire: every token it has ends
//        (POST /api/v3/orgs/githost/agents/<worker>/restore undoes it).
//   node dogfood-mint.ts --list [--reports a,b,c]             the agents lead made; flags strays: no
//        live token, or (with --reports, lead's current reports) not among them. Prints the
//        --revoke line for each.
//
// The token lands in the brief, so in two transcripts; it's kept worth little there: one
// repository, can't mint, rotate or widen itself, expires in a week, lead revokes it at retire.
// The worker passes it to dogfood-join.ts on stdin, never in argv (process lists, history), and
// never echoes it. Because lead made it, the worker can never do more than lead can, and its
// grant keeps it to the record even if a team gives it more.
//
// Authenticated as lead: an owner of org `githost` with a full-access token, which
// dogfood-setup.ts put in lead's own folder (<lead's folder>/.githost/token): found by walking
// up from the current directory, or DOGFOOD_TOKEN_FILE. The instance: DOGFOOD_URL
// (http://127.0.0.1:7800). Node built-ins only. selfhost (selfhost-lead), 2026-12-12.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ORG = "githost";
const REPO = "githost/program";
const TOKEN_NAME = "dogfood";
const PERMISSIONS = { contents: "write", pull_requests: "write", issues: "write", metadata: "read" };
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const args = process.argv.slice(2);
const flag = (k: string): boolean => args.includes(k);
const opt = (k: string): string | undefined => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const valued = new Set(["--days", "--reports", "--renew", "--revoke"]);
const positional = args.filter((a, i) => !a.startsWith("--") && !valued.has(args[i - 1] ?? ""));
const days = Number(opt("--days") ?? 7);
const url = (process.env.DOGFOOD_URL ?? "http://127.0.0.1:7800").replace(/\/$/, "");
const USAGE = "usage: node dogfood-mint.ts <worker> [--maintainer] [--days N] | --renew <worker> | --revoke <worker> | --list [--reports a,b]";

function die(s: string): never {
  console.error(`dogfood-mint: ${s}`);
  process.exit(1);
}
if (Number.isNaN(days) || days <= 0 || days > 365) die("--days must be 1 to 365");
const checkName = (w: string | undefined): string => (w !== undefined && LOGIN.test(w) ? w : die(USAGE));

function tokenFile(): string {
  const given = process.env.DOGFOOD_TOKEN_FILE;
  if (given !== undefined && given !== "") return given;
  for (let d = resolve(process.cwd()), i = 0; i < 4; d = dirname(d), i++) if (existsSync(join(d, ".githost/token"))) return join(d, ".githost/token");
  die("no .githost/token above this directory (lead's, from dogfood-setup.ts); set DOGFOOD_TOKEN_FILE");
}
const token = readFileSync(tokenFile(), "utf8").trim();

async function api<T = unknown>(method: string, path: string, body?: unknown, ok: number[] = [200, 201, 204]): Promise<{ status: number; json: T }> {
  const r = await fetch(url + path, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/json", ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  if (!ok.includes(r.status)) die(`${method} ${path} → ${r.status} ${text.slice(0, 300)}`);
  const json: unknown = text !== "" ? JSON.parse(text) : undefined;
  return { status: r.status, json: json as T };
}

// These carry null where the wire does (a timestamp that isn't set, an agent with no creator).
interface Token {
  id: number;
  name: string;
  revoked_at?: string | null;
  expires_at?: string | null;
}
interface Agent {
  login: string;
  type?: string;
  revoked?: boolean;
  suspended_at?: string | null;
  creator?: { login: string } | null;
}

const isSet = (s: string | null | undefined): s is string => s !== undefined && s !== null && s !== "";
const live = (t: Token): boolean => !isSet(t.revoked_at) && (!isSet(t.expires_at) || Date.parse(t.expires_at) > Date.now());
const tokensOf = async (w: string): Promise<Token[]> => (await api<Token[]>("GET", `/api/v3/users/${w}/tokens`)).json;

async function mint(worker: string): Promise<void> {
  const t = (
    await api<{ token: string; expires_at: string }>("POST", `/api/v3/users/${worker}/tokens`, {
      name: TOKEN_NAME,
      permissions: PERMISSIONS,
      repositories: [REPO],
      expires_at: new Date(Date.now() + days * 86400e3).toISOString(),
    })
  ).json;
  console.log(`For ${worker}'s brief (${REPO} only, expires ${t.expires_at.slice(0, 10)}). Tell the worker to run this once and never to echo the token:`);
  console.log(`  node <your checkout>/projects/selfhost/tools/dogfood-join.ts ${worker} <<'TOKEN'\n${t.token}\nTOKEN`);
}

const me = (await api<{ login: string; admin?: boolean }>("GET", "/api/me")).json;
if (me.admin === true) die("this is an administrator's token: use lead's own (an org owner), not the instance's");

const revoke = opt("--revoke");
const renew = opt("--renew");
if (flag("--list")) {
  const reportList = opt("--reports");
  const reports = reportList !== undefined && reportList !== "" ? new Set(reportList.split(",").map((s) => s.toLowerCase())) : undefined;
  let strays = 0;
  for (let after = ""; ; ) {
    const agents = (await api<Agent[]>("GET", `/api/v3/user/agents?per_page=100${after !== "" ? `&after=${after}` : ""}`)).json;
    for (const a of agents) {
      if (a.revoked === true || isSet(a.suspended_at)) continue;
      const n = (await tokensOf(a.login)).filter(live).length;
      const why: string[] = [];
      if (n === 0) why.push("no live token");
      if (reports !== undefined && !reports.has(a.login.toLowerCase())) why.push("not a current report");
      console.log(`${a.login}\t${n} live token(s)${why.length > 0 ? `\tSTRAY: ${why.join(", ")}\tnode dogfood-mint.ts --revoke ${a.login}` : ""}`);
      strays += why.length > 0 ? 1 : 0;
    }
    if (agents.length < 100) break;
    after = agents[agents.length - 1]?.login ?? "";
  }
  console.log(`dogfood-mint: ${strays} stray(s)`);
} else if (revoke !== undefined && revoke !== "") {
  const w = checkName(revoke);
  // The org's agent (lead made it, the org owns it): its owners revoke it.
  await api("DELETE", `/api/v3/orgs/${ORG}/agents/${w}`);
  console.log(`dogfood-mint: ${w} revoked (every token ended)`);
} else if (renew !== undefined && renew !== "") {
  const w = checkName(renew);
  for (const t of (await tokensOf(w)).filter((t) => live(t) && t.name === TOKEN_NAME)) await api("DELETE", `/api/v3/users/${w}/tokens/${t.id}`);
  await mint(w);
} else {
  const worker = checkName(positional[0]);
  const team = flag("--maintainer") ? "maintainers" : "agents";
  const grant = { permissions: PERMISSIONS, repositories: [REPO] };
  const made = await api<{ message?: string } | undefined>("POST", "/api/v3/user/agents", { login: worker, grant }, [201, 422]);
  if (made.status === 422) {
    const a = await api<Agent | undefined>("GET", `/api/v3/users/${worker}`, undefined, [200, 404]);
    if (a.status !== 200 || a.json?.type !== "Bot" || a.json?.creator?.login.toLowerCase() !== me.login.toLowerCase())
      die(`${worker} exists and isn't an agent ${me.login} made: ${made.json?.message ?? ""}`);
    console.error(`dogfood-mint: ${worker} is already ${me.login}'s agent (use --renew for a fresh token)`);
  }
  // Lead's own agent joins at once, as an org's own agents do (no invitation).
  const mem = (await api<{ state?: string } | undefined>("PUT", `/api/v3/orgs/${ORG}/memberships/${worker}`, { role: "member" })).json;
  if (mem?.state !== "active") die(`${worker}'s membership of ${ORG} is ${mem?.state}, not active`);
  await api("PUT", `/api/orgs/${ORG}/teams/${team}/members/${worker}`);
  await mint(worker);
}
