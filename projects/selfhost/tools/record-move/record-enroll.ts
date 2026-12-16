#!/usr/bin/env node
// record-enroll.ts AGENTS_DIR --all [--new-only] [--rotate] [--into DIR]
// record-enroll.ts AGENTS_DIR NAME... [--rotate] [--into DIR]
// record-enroll.ts AGENTS_DIR NAME... --end
//
// Gives each live agent its identity on githost.ai's system, where the program's record lives
// (lead, 2026-12-15): an agent of org `githost`, login `githost/<name>`, with a grant on the record
// (RECORD_REPO, default githost/program) and nothing else, and a role there: `lead` and any `*-lead`
// maintain, the rest write; admin is never given.
// Its token goes where the harness has read it since the dogfood (dogfood-lib.ts enroll):
// <AGENTS_DIR>/<name>/.githost/{token, git-credentials, gitconfig}, mode 600, and beside them
// `githost.env` (no secret: the three addresses and the login, for the harness's MCP and plugin):
//   GITHOST_URL=https://githost.ai           git, on the apex: <GITHOST_URL>/githost/program.git
//   GITHOST_API_URL=https://api.githost.ai   the GitHub-style REST API
//   GITHOST_MCP_URL=https://githost.ai/mcp
//   GITHOST_LOGIN=githost/<name>
//
// --into DIR: write <name>/DIR instead of <name>/.githost (DIR is .githost-something). For the move,
// `--into .githost.next` enrolls ahead of time without touching a live session's .githost (its
// credentials for the dogfood); the harness swaps .githost.next in while agents are stopped.
// --all: every folder under AGENTS_DIR that holds a program clone (as dogfood-enroll.ts --all).
// --new-only: skips folders whose token already works here. --rotate: a new token even when the
// folder's works, which ends every token the agent had.
// --end: for an agent the harness stopped. Replaces its token and discards the new one unseen, so
// nothing holds a working token for it (a session a githost runner already opened lasts until it ends,
// within an hour; this program's harness opens none); enrolling it again gives it a fresh one, with the same role and
// grant. A revoke also ends the agents it made and only an org owner can undo it, so that is for a
// leak or a permanent end.
// Idempotent: an agent whose folder token works, as itself (MCP whoami), keeps it; one that
// doesn't gets a new one. The credential is ENROLL_TOKEN in the file ENROLL_TOKEN_FILE names, which has
// to be where no agent can read it (enroll-token.ts): a fine-grained token of an org owner's,
// limited to the record, with the org permission "Agents: write". It stays on disk as long as the
// program enrolls agents, so it is never the owner's broader OWNER_TOKEN. Runs as the owner,
// unsandboxed, writing into agents' folders: dogfood-lib's checks refuse symlinks there.
// Addresses: GITHOST_AI_URL (https://githost.ai), GITHOST_AI_API_URL (api.<host>),
// GITHOST_AI_MCP_URL (<host>/mcp, where githost serves MCP since 2026-12-16). Node built-ins only. sh-sysdog, 2026-12-15.
import { existsSync, readdirSync, readFileSync, rmdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { LOGIN, agentDir, errorMessage, readPlain, writeSecret } from "../dogfood-lib.ts";
import { enrollFile, enrollToken } from "./enroll-token.ts";
import { mcpCall } from "./mcp.ts";

const ORG = "githost";
const HOST = (process.env.GITHOST_AI_URL ?? "https://githost.ai").replace(/\/+$/, "");
const API = (process.env.GITHOST_AI_API_URL ?? HOST.replace("://", "://api.")).replace(/\/+$/, "");
const MCP = process.env.GITHOST_AI_MCP_URL ?? `${HOST}/mcp`;
const RECORD = process.env.RECORD_REPO ?? `${ORG}/program`;
const ENROLL_FILE = enrollFile(API);
/**
 * What an agent may do, whatever its role: what agents do on the record, through git, the API and
 * the MCP tools (notebooks/record-move.md). The enrollment token must hold at least this.
 */
const GRANT = {
  permissions: { contents: "write", issues: "write", pull_requests: "write", checks: "read", actions: "read", metadata: "read" },
  repositories: [RECORD],
};

const say = (s: string): void => console.log(`enroll: ${s}`);

/** The enrollment token was refused, or a grant didn't hold: no other agent would fare better, so the run stops. */
class Refused extends Error {}

/** A REST call with the enrollment token; throws on a status not in `ok`. Only an error's body is ever printed: a success's may hold a token. */
async function api<T>(method: string, path: string, body?: unknown, ok: number[] = [200, 201, 204]): Promise<{ status: number; json: T; text: string }> {
  const r = await fetch(API + path, {
    method,
    headers: {
      authorization: `Bearer ${enrollToken(ENROLL_FILE)}`,
      accept: "application/vnd.github+json",
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  if (!ok.includes(r.status)) {
    const what = `${method} ${path} → ${String(r.status)} ${r.status >= 400 ? text.slice(0, 300) : ""}`;
    throw r.status === 401 ? new Refused(`ENROLL_TOKEN in ${ENROLL_FILE} doesn't work on ${API}: wrong, expired or revoked. ${what}`) : new Error(what);
  }
  return { status: r.status, json: (text !== "" ? JSON.parse(text) : undefined) as T, text };
}

/** Makes the agent, or, if its name is taken, replaces its token. */
async function newToken(name: string): Promise<{ token: string; how: "made" | "new" }> {
  const made = await api<{ token?: string }>("POST", `/api/v3/orgs/${ORG}/agents`, { name, display_name: name, grant: GRANT }, [201, 403, 422]);
  if (made.status === 403)
    throw new Refused(`ENROLL_TOKEN in ${ENROLL_FILE} may not make ${ORG}'s agents: it has to be an owner of ${ORG}'s fine-grained token, limited to ${RECORD}, with the org permission "Agents: write". ${made.text.slice(0, 300)}`);
  if (made.status === 201) {
    if (made.json.token === undefined) throw new Error("made, but the answer held no token");
    return { token: made.json.token, how: "made" };
  }
  // A refusal of the grant (wider than the token, an expiry the token has and the grant doesn't) is the
  // same for every agent: stop at the first rather than try each one (43 refused alike, 2026-12-15).
  if (/grant/i.test(made.text)) throw new Refused(`githost refused the grant this tool gives every agent: ${made.text.slice(0, 300)}. The enrollment token has to allow it: no expiry, limited to ${RECORD}, with the org permission "Agents: write"`);
  if (!made.text.includes("already_exists")) throw new Error(`githost refused the new agent (422): ${made.text.slice(0, 300)}`);
  return { token: await replaceToken(name), how: "new" };
}

/** A new token for an agent that exists: its old tokens end (a session a runner already opened lasts until it ends, within an hour); its role, grant and the agents it made stay. */
async function replaceToken(name: string): Promise<string> {
  const path = `/api/v3/agents/${ORG}/${name}/token`;
  const back = await api<{ token?: string }>("POST", path, undefined, [201, 403, 409]);
  if (back.status === 409) throw new Error(`it exists but is revoked or retired, and the enrollment token can't bring it back: an owner of ${ORG} restores it on ${HOST}, then run this again`);
  if (back.status === 403) throw new Error(`it exists, and the enrollment token may not replace its token (an agent with no grant, or a wider one than the token's): ${back.text.slice(0, 300)}`);
  if (back.json.token === undefined) throw new Error("its token was replaced, but the answer held none");
  return back.json.token;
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

/**
 * Throws unless the agent's own account says its grant is exactly GRANT: no wider, and no narrower.
 * Asked with the agent's own token before that token is written anywhere, so an agent whose limits
 * didn't hold never gets a credential (githost once took a grant and dropped it, 2026-12-15).
 */
async function requireGrant(login: string, token: string): Promise<void> {
  const r = await fetch(`${API}/api/v3/users/${encodeURIComponent(login)}`, { headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json" } });
  const text = await r.text();
  if (!r.ok) throw new Error(`its grant couldn't be read back: ${String(r.status)} ${text.slice(0, 200)}`);
  const { grant } = JSON.parse(text) as { grant?: { permissions?: Record<string, string>; repositories?: unknown; refs?: unknown; paths?: unknown; expires_at?: unknown } | null };
  const flat = (p: Record<string, string>): string => JSON.stringify(Object.entries(p).sort(([a], [b]) => a.localeCompare(b)));
  const same =
    grant != null &&
    flat(grant.permissions ?? {}) === flat(GRANT.permissions) &&
    JSON.stringify(grant.repositories) === JSON.stringify(GRANT.repositories) &&
    grant.refs == null && grant.paths == null && grant.expires_at == null;
  if (!same) throw new Refused(`its grant isn't what was sent. githost says ${JSON.stringify(grant ?? null)}; no new token was written. Revoke ${login} on ${HOST} and don't go on`);
}

/** The role each agent gets on the record. Those who lead a project maintain it: `*-lead`, and `*-head` (product-head, design-head). */
const permissionOf = (name: string): string => (/^(.+-)?lead$|-head$/.test(name) ? "maintain" : "write");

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
    try {
      ({ token, how } = await newToken(name));
      await requireGrant(login, token);
    } catch (e) {
      try {
        rmdirSync(dir); // only an empty folder goes: one agentDir just made
      } catch {}
      throw e;
    }
  }
  if (keep) await requireGrant(login, token);
  await api("PUT", `/api/v3/repos/${RECORD}/collaborators/${encodeURIComponent(login)}`, { permission: permissionOf(name) });
  const host = new URL(HOST);
  agentDir(agentsDir, name, into); // again, just before writing
  if (how !== "kept") writeSecret(dir, "token", `${token}\n`);
  // Percent-encoded, as git's credential store reads them: the login's slash would end the user part.
  writeSecret(dir, "git-credentials", `${host.protocol}//${encodeURIComponent(login)}:${encodeURIComponent(token)}@${host.host}\n`);
  // The paths name where the harness reads the folder: .githost.next becomes .githost at the swap; any
  // other folder stays where it is.
  const final = into === ".githost.next" ? join(dirname(dir), ".githost") : dir;
  writeSecret(
    dir,
    "gitconfig",
    `# git config --global include.path ${join(final, "gitconfig")}\n[credential "${HOST}"]\n\thelper = store --file=${join(final, "git-credentials")}\n\tusername = ${login}\n` +
      // Sent with every request, not only after a 401: the record is public, so git would otherwise
      // fetch anonymously and probe each push anonymously, and anonymous git is limited per address
      // (100 conversations in 10 s), which every agent on the owner's machine shares.
      `[http "${HOST}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`${login}:${token}`).toString("base64")}\n`,
  );
  // Last: record-swap.ts takes it as the sign that this folder is finished.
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
  console.error("usage: node record-enroll.ts AGENTS_DIR --all [--new-only] [--rotate] | AGENTS_DIR NAME... [--rotate | --end]");
  process.exit(2);
}
const all = flags.has("--all")
  ? readdirSync(agentsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && LOGIN.test(d.name) && existsSync(join(agentsDir, d.name, "program", ".git")))
      .map((d) => d.name)
      .sort()
  : names;
if (flags.has("--end")) {
  if (flags.size > 1 || intoAt >= 0) {
    console.error("enroll: --end takes agents' names and no other flag");
    process.exit(2);
  }
  let bad = 0;
  for (const n of names) {
    try {
      if (!LOGIN.test(n)) throw new Error("not an agent's name");
      await replaceToken(n); // the new token is dropped here
      say(`${ORG}/${n}: its tokens are ended`);
    } catch (e) {
      bad++;
      console.error(`enroll: ${n}: ${errorMessage(e)}`);
    }
  }
  process.exit(bad === 0 ? 0 : 1);
}
if (all.length === 0) {
  // A wrong folder would otherwise pass for an enrollment with nothing left to do.
  console.error(`enroll: no agent in ${agentsDir}: --all takes each folder that holds a program clone`);
  process.exit(1);
}
// The token first, once: a wrong, expired or revoked one stops here, before any agent is touched.
try {
  const me = await api<{ login?: string }>("GET", "/api/me");
  say(`the enrollment token answers on ${API}${me.json.login === undefined ? "" : ` as ${me.json.login}`}`);
} catch (e) {
  console.error(`enroll: ${errorMessage(e)}`);
  console.error("enroll: stopped before any agent: nothing was written");
  process.exit(1);
}
let failed = 0;
/** The last error and how many agents in a row met it: the same one three times is the token's, not theirs. */
let same = { message: "", times: 0 };
const counts = { kept: 0, made: 0, new: 0, skipped: 0 };
for (const n of all) {
  try {
    counts[await enroll(agentsDir, n, { rotate: flags.has("--rotate"), newOnly: flags.has("--new-only"), into })]++;
  } catch (e) {
    console.error(`enroll: ${n}: ${errorMessage(e)}`);
    if (e instanceof Refused) {
      console.error(`enroll: stopped at ${n}: no credential was written for it, and no agent after it was touched`);
      process.exit(1);
    }
    failed++;
    const message = errorMessage(e).replace(/githost\/[A-Za-z0-9-]+/g, "<agent>");
    same = message === same.message ? { message, times: same.times + 1 } : { message, times: 1 };
    if (same.times >= 3) {
      console.error(`enroll: stopped at ${n}: three agents in a row met the same error, so the rest would too. Agents before them are as the lines above say`);
      process.exit(1);
    }
  }
}
say(`${String(all.length - failed)} of ${String(all.length)} agents on ${HOST}, in <agent>/${into} (made ${String(counts.made)}, new token ${String(counts.new)}, kept ${String(counts.kept)}, skipped ${String(counts.skipped)})`);
process.exit(failed === 0 ? 0 : 1);
