#!/usr/bin/env node
// record-enroll.ts AGENTS_DIR --all [--new-only] [--rotate] [--into DIR]
// record-enroll.ts AGENTS_DIR NAME... [--rotate] [--into DIR]
//
// Gives each live agent its identity on githost.ai's system, where the program's record lives
// (lead, 2026-12-15): an agent of org `githost`, login `githost/<name>`, with a grant on the record
// (RECORD_REPO, default githost/program): `lead` and any `*-lead` maintain, the rest write; admin is never given.
// Its token goes where the harness has read it since the dogfood (dogfood-lib.ts enroll):
// <AGENTS_DIR>/<name>/.githost/{token, git-credentials, gitconfig}, mode 600, and beside them
// `githost.env` (no secret: the three addresses and the login, for the harness's MCP and plugin):
//   GITHOST_URL=https://githost.ai           git, on the apex: <GITHOST_URL>/githost/program.git
//   GITHOST_API_URL=https://api.githost.ai   the GitHub-style REST API
//   GITHOST_MCP_URL=https://mcp.githost.ai/mcp
//   GITHOST_LOGIN=githost/<name>
//
// --into DIR: write <name>/DIR instead of <name>/.githost (DIR is .githost-something). For the move,
// `--into .githost.next` enrolls ahead of time without touching a live session's .githost (its
// credentials for the dogfood); the harness swaps .githost.next in while agents are stopped.
// --all: every folder under AGENTS_DIR that holds a program clone (as dogfood-enroll.ts --all).
// --new-only: skips folders whose token already works here. --rotate: a new token even when the
// folder's works (revoke then restore, which ends every token the agent had).
// Idempotent: an agent whose folder token works, as itself (MCP whoami), keeps it; one that
// doesn't gets a new one. The owner's credential is OWNER_TOKEN in githost.ai-owner.env in the
// secrets folder (GITHOST_SECRETS_DIR, else ~/.config/githost/secrets). Runs as the owner,
// unsandboxed, writing into agents' folders: dogfood-lib's checks refuse symlinks there.
// Addresses: GITHOST_AI_URL (https://githost.ai), GITHOST_AI_API_URL (api.<host>),
// GITHOST_AI_MCP_URL (mcp.<host>/mcp). Node built-ins only. sh-sysdog, 2026-12-15.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { LOGIN, agentDir, errorMessage, readPlain, writeSecret } from "../dogfood-lib.ts";
import { mcpCall } from "./mcp.ts";

const ORG = "githost";
const HOST = (process.env.GITHOST_AI_URL ?? "https://githost.ai").replace(/\/+$/, "");
const API = (process.env.GITHOST_AI_API_URL ?? HOST.replace("://", "://api.")).replace(/\/+$/, "");
const MCP = process.env.GITHOST_AI_MCP_URL ?? `${HOST.replace("://", "://mcp.")}/mcp`;
const RECORD = process.env.RECORD_REPO ?? `${ORG}/program`;
const SECRETS = process.env.GITHOST_SECRETS_DIR ?? join(homedir(), ".config/githost/secrets");
const OWNER_FILE = join(SECRETS, "githost.ai-owner.env");

const say = (s: string): void => console.log(`enroll: ${s}`);

function ownerToken(): string {
  const line = existsSync(OWNER_FILE) ? readFileSync(OWNER_FILE, "utf8").split("\n").find((l) => l.startsWith("OWNER_TOKEN=")) : undefined;
  const t = line?.slice("OWNER_TOKEN=".length).trim() ?? "";
  if (t === "") throw new Error(`no OWNER_TOKEN in ${OWNER_FILE}: the credential that makes ${ORG}'s agents goes there`);
  return t;
}

/** The owner's REST call; throws on a status not in `ok`, never printing a body that may hold a token. */
async function api<T>(method: string, path: string, body?: unknown, ok: number[] = [200, 201, 204]): Promise<{ status: number; json: T }> {
  const r = await fetch(API + path, {
    method,
    headers: {
      authorization: `Bearer ${ownerToken()}`,
      accept: "application/vnd.github+json",
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  const quiet = /\/agents$|\/restore$/.test(path);
  if (!ok.includes(r.status)) throw new Error(`${method} ${path} → ${String(r.status)} ${quiet ? "" : text.slice(0, 300)}`);
  return { status: r.status, json: (text !== "" ? JSON.parse(text) : undefined) as T };
}

/**
 * Refuses, before anything is changed, an OWNER_TOKEN that can't enroll. Today githost lets only an
 * org owner's full-access token make, revoke and restore the org's agents, and answers a
 * fine-grained one 403. A narrower enrollment credential is being settled (2026-12-15): this check
 * changes with it. Reads only: who the token is, its account's own token list (which githost
 * refuses to a fine-grained token), and its role in the org.
 */
async function checkOwner(): Promise<void> {
  const need = `It comes from OWNER_TOKEN in ${OWNER_FILE}, and githost lets only an owner of ${ORG}, with a full-access token, make its agents. Nothing was changed.`;
  const me = await api<{ login?: string; type?: string }>("GET", "/api/v3/user", undefined, [200, 401, 403]);
  if (me.status !== 200 || me.json.login === undefined) throw new Error(`OWNER_TOKEN doesn't work on ${API} (${String(me.status)}): wrong, expired or revoked. ${need}`);
  const { login } = me.json;
  const list = await api("GET", "/api/v3/user/tokens", undefined, [200, 401, 403]);
  if (list.status !== 200) throw new Error(`OWNER_TOKEN is ${login}'s, but not a full-access token (${String(list.status)} listing its own tokens): a fine-grained token can't make agents. ${need}`);
  const role = await api<{ role?: string; state?: string }>("GET", `/api/v3/orgs/${ORG}/memberships/${encodeURIComponent(login)}`, undefined, [200, 403, 404]);
  if (role.status !== 200 || role.json.role !== "admin") throw new Error(`OWNER_TOKEN is ${login}'s, who isn't an owner of ${ORG} (${role.status === 200 ? (role.json.role ?? "no role") : String(role.status)}). ${need}`);
  say(`as ${login}, an owner of ${ORG}, with a full-access token`);
}

/** Who `token` is, by MCP whoami (the system has no GET /api/v3/user), or undefined if it doesn't work. */
async function whoami(token: string): Promise<string | undefined> {
  try {
    const a = await mcpCall(MCP, token, "whoami");
    if (a.isError || typeof a.value !== "object" || a.value === null) return undefined;
    const v = a.value as { login?: unknown; account?: { login?: unknown } };
    const login = typeof v.login === "string" ? v.login : typeof v.account?.login === "string" ? v.account.login : undefined;
    return login;
  } catch {
    return undefined;
  }
}

/** The grant each agent gets on the record. */
const permissionOf = (name: string): string => (name === "lead" || name.endsWith("-lead") ? "maintain" : "write");

async function enroll(agentsDir: string, name: string, { rotate, newOnly, into }: { rotate: boolean; newOnly: boolean; into: string }): Promise<"kept" | "made" | "new" | "skipped"> {
  const dir = agentDir(agentsDir, name, into);
  const login = `${ORG}/${name}`;
  const kept = rotate ? undefined : readPlain(join(dir, "token"))?.trim();
  // Kept only if it is this agent's own token on this instance: any other that works (the owner's,
  // another agent's, the dogfood's) must never stay in this agent's folder.
  const keep = kept !== undefined && kept !== "" && (await whoami(kept)) === login;
  if (keep && newOnly) return "skipped";
  let token: string;
  let how: "kept" | "made" | "new";
  if (keep) {
    token = kept;
    how = "kept";
  } else {
    const made = await api<{ login?: string; token?: string }>("POST", `/api/v3/orgs/${ORG}/agents`, { name, display_name: name }, [201, 409, 422]);
    if (made.status === 201 && made.json.token !== undefined) {
      token = made.json.token;
      how = "made";
    } else {
      // It exists: a fresh token is a revoke and a restore (only the account itself mints a full
      // token), which ends any it had.
      await api("POST", `/api/v3/agents/${ORG}/${name}/revoke`);
      const back = await api<{ token?: string }>("POST", `/api/v3/agents/${ORG}/${name}/restore`);
      if (back.json.token === undefined) throw new Error("the restore answered no token");
      token = back.json.token;
      how = "new";
    }
  }
  await api("PUT", `/api/v3/repos/${RECORD}/collaborators/${encodeURIComponent(login)}`, { permission: permissionOf(name) });
  const host = new URL(HOST);
  agentDir(agentsDir, name, into); // again, just before writing
  if (how !== "kept") writeSecret(dir, "token", `${token}\n`);
  // Percent-encoded, as git's credential store reads them: the login's slash would end the user part.
  writeSecret(dir, "git-credentials", `${host.protocol}//${encodeURIComponent(login)}:${encodeURIComponent(token)}@${host.host}\n`);
  // The paths name where the harness reads the folder: .githost, which .githost.next becomes at the swap.
  const final = join(dirname(dir), ".githost");
  writeSecret(
    dir,
    "gitconfig",
    `# git config --global include.path ${join(final, "gitconfig")}\n[credential "${HOST}"]\n\thelper = store --file=${join(final, "git-credentials")}\n\tusername = ${login}\n` +
      // Sent with every request, not only after a 401: the record is public, so git would otherwise
      // fetch anonymously and probe each push anonymously, and anonymous git is limited per address
      // (100 conversations in 10 s), which every agent on the owner's machine shares.
      `[http "${HOST}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`${login}:${token}`).toString("base64")}\n`,
  );
  writeSecret(dir, "githost.env", `GITHOST_URL=${HOST}\nGITHOST_API_URL=${API}\nGITHOST_MCP_URL=${MCP}\nGITHOST_LOGIN=${login}\n`);
  say(`${login}: ${how === "kept" ? "exists, its token works" : how === "made" ? "made" : "exists, new token"}; ${permissionOf(name)} on ${RECORD}`);
  return how;
}

const args = process.argv.slice(2);
const [agentsDir, ...rest] = args;
const intoAt = rest.indexOf("--into");
const into = intoAt >= 0 ? (rest[intoAt + 1] ?? "") : ".githost";
const plain = rest.filter((_, i) => intoAt < 0 || (i !== intoAt && i !== intoAt + 1));
const flags = new Set(plain.filter((a) => a.startsWith("--")));
const names = plain.filter((a) => !a.startsWith("--"));
if (agentsDir === undefined || agentsDir.startsWith("--") || (!flags.has("--all") && names.length === 0)) {
  console.error("usage: node record-enroll.ts AGENTS_DIR --all [--new-only] [--rotate] | AGENTS_DIR NAME... [--rotate]");
  process.exit(2);
}
const all = flags.has("--all")
  ? readdirSync(agentsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && LOGIN.test(d.name) && existsSync(join(agentsDir, d.name, "program", ".git")))
      .map((d) => d.name)
      .sort()
  : names;
try {
  await checkOwner();
} catch (e) {
  console.error(`enroll: ${errorMessage(e)}`);
  process.exit(1);
}
let failed = 0;
const counts = { kept: 0, made: 0, new: 0, skipped: 0 };
for (const n of all) {
  try {
    counts[await enroll(agentsDir, n, { rotate: flags.has("--rotate"), newOnly: flags.has("--new-only"), into })]++;
  } catch (e) {
    failed++;
    console.error(`enroll: ${n}: ${errorMessage(e)}`);
  }
}
say(`${String(all.length - failed)} of ${String(all.length)} agents on ${HOST}, in <agent>/${into} (made ${String(counts.made)}, new token ${String(counts.new)}, kept ${String(counts.kept)}, skipped ${String(counts.skipped)})`);
process.exit(failed === 0 ? 0 : 1);
