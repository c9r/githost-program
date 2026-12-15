#!/usr/bin/env node
// githost-ai-sync.ts setup | pass [githost|program ...]
//
// Seeds githost.ai's public githost/githost and githost/program, once, in steps that fit under the
// edge's 100 MB request cap; the owner's own loop keeps them current after that (lead, 2026-12-15).
// githost/program is the record's next home, so it's seeded from the record's master, the dogfood's
// githost/program (read only), commit for commit: every agent's clone moves to it. Both are public,
// on GitHub and on githost.ai (the owner's decision, 2026-12-15); a machine path or personal detail
// found in either history is rewritten out, never hidden by making the repository private.
//   setup  On the system, as the owner: OWNER_TOKEN in githost.ai-owner.env (secrets folder), a
//          token the owner makes at <host>/settings/tokens after claiming the instance. The API is
//          api.<host>. Org `githost` with the owner as its first owner, githost/githost and
//          githost/program public, and the org's agent `mirror` with admin on just those two (a
//          mirror carries what its source has, the hooks in .githost/ included, and only an admin
//          may change those; the system has no team routes, so a grant to the agent stands where the
//          team did). Its token goes to the secrets folder as githost.ai-mirror.gitconfig, an
//          extraHeader git reads through an include, never argv or the environment, and as
//          GITHOST_MIRROR_USER and _TOKEN in githost.ai-mirror.env (the owner's loop reads those), its other lines kept.
//   pass   For each repository: fetch the source into SYNC_DIR/<name>.git, push what's new in
//          steps that fit under the edge's 100 MB cap, then make githost.ai's branches and tags
//          exactly the source's (forced, pruned). refs/synced/ remembers what githost.ai has.
// The secrets folder is GITHOST_SECRETS_DIR or ~/.config/githost/secrets; the mirrors are in
// SYNC_DIR or ~/.config/githost/sync. Node built-ins only. selfhost-lead, 2026-12-15.
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { dropSteps, errorMessage, say, stepPush } from "./dogfood-lib.ts";

const HOST = process.env.GITHOST_AI_URL ?? "https://githost.ai";
const ORG = "githost";
const SECRETS = process.env.GITHOST_SECRETS_DIR ?? join(homedir(), ".config/githost/secrets");
const SYNC = process.env.SYNC_DIR ?? join(homedir(), ".config/githost/sync");
const HEADER_FILE = join(SECRETS, "githost.ai-mirror.gitconfig");
/** Each mirrored repository: its name on githost.ai and where its primary is. */
const REPOS: { name: string; source: string; private: boolean }[] = [
  { name: "githost", source: process.env.SYNC_GITHOST_SOURCE ?? "http://127.0.0.1:7711/git/githost.git", private: false },
  // The record's master, never anything rewritten from it, so the move keeps every commit.
  { name: "program", source: process.env.SYNC_PROGRAM_SOURCE ?? "http://127.0.0.1:7800/githost/program.git", private: false },
];

const envValue = (file: string, key: string): string | undefined => {
  if (!existsSync(file)) return undefined;
  for (const line of readFileSync(file, "utf8").split("\n")) if (line.startsWith(`${key}=`)) return line.slice(key.length + 1).trim();
  return undefined;
};

/** The system's GitHub-style API: its own host (api.<host>), GITHOST_AI_API_URL to override. */
const API = process.env.GITHOST_AI_API_URL ?? HOST.replace("://", "://api.");
/** The owner's token, made at <host>/settings/tokens after the claim, kept in the secrets folder. */
const OWNER_FILE = join(SECRETS, "githost.ai-owner.env");

async function api<T>(method: string, path: string, body?: unknown, ok: number[] = [200, 201, 204]): Promise<{ status: number; json: T }> {
  const token = envValue(OWNER_FILE, "OWNER_TOKEN");
  if (token === undefined || token === "") throw new Error(`no OWNER_TOKEN in ${OWNER_FILE}: the owner claims the instance, makes a token at ${HOST}/settings/tokens and keeps it there`);
  const r = await fetch(API + path, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  // Never the response of a call that answers a token.
  if (!ok.includes(r.status)) throw new Error(`${method} ${path} → ${r.status} ${path.endsWith("/agents") || path.endsWith("/restore") ? "" : text.slice(0, 300)}`);
  return { status: r.status, json: (text !== "" ? JSON.parse(text) : undefined) as T };
}

/**
 * On the system (program system-design.md): everything as the owner, whose token makes the org
 * theirs. The org githost, its public githost and program, and its agent `mirror` with admin on
 * both: the system has no team routes, so a grant to the agent stands where the team `mirror` did.
 */
async function setup(): Promise<void> {
  // The caller (the owner's token) becomes the org's first owner.
  if ((await api("GET", `/api/v3/orgs/${ORG}`, undefined, [200, 404])).status === 404) {
    // A fine-grained token can't make an organization (403), and the site makes no other kind.
    if ((await api("POST", "/api/v3/admin/organizations", { login: ORG }, [200, 201, 403])).status === 403)
      throw new Error(`OWNER_TOKEN is fine-grained, so the owner makes the org: ${HOST}/organizations/new, login ${ORG}; then run setup again`);
    say(`org ${ORG}: made, the owner its first owner`);
  } else say(`org ${ORG}: exists`);
  for (const r of REPOS) {
    const visibility = r.private ? "private" : "public";
    if ((await api("GET", `/api/v3/repos/${ORG}/${r.name}`, undefined, [200, 404])).status === 404) {
      await api("POST", `/api/v3/orgs/${ORG}/repos`, { name: r.name, private: r.private, visibility });
      say(`${ORG}/${r.name}: made, ${visibility}`);
    }
    // An existing repository's visibility is someone's decision: say so rather than change it.
    const v3 = (await api<{ private?: boolean }>("GET", `/api/v3/repos/${ORG}/${r.name}`)).json;
    if (v3.private !== r.private) throw new Error(`${ORG}/${r.name} isn't ${visibility}`);
  }
  // A fresh token each setup: made with the agent, or a revoke and restore when it exists.
  const made = await api<{ login: string; token?: string }>("POST", `/api/v3/orgs/${ORG}/agents`, { name: "mirror", display_name: "Mirror of the local primaries" }, [201, 403, 409, 422]);
  let login: string;
  let token: string | undefined;
  if (made.status === 201) ({ login, token } = made.json);
  else if (made.status === 403) {
    // A fine-grained OWNER_TOKEN can't make or restore an agent: the owner made it on the org's
    // Agents page and saved its token in githost.ai-mirror.env. Use it once it proves to be the agent's.
    login = `${ORG}/mirror`;
    token = envValue(join(SECRETS, "githost.ai-mirror.env"), "GITHOST_MIRROR_TOKEN");
    const r = await fetch(`${API}/api/me`, { headers: { authorization: `Bearer ${token ?? ""}` } });
    const me = r.ok ? ((await r.json()) as { login?: string }).login : undefined;
    if (me !== login) throw new Error(`OWNER_TOKEN is fine-grained, so the owner makes the agent: ${HOST}/orgs/${ORG}/agents?new=1, name mirror, its token saved as GITHOST_MIRROR_TOKEN in githost.ai-mirror.env; then run setup again`);
  } else {
    await api("POST", `/api/v3/agents/${ORG}/mirror/revoke`);
    ({ login, token } = (await api<{ login: string; token?: string }>("POST", `/api/v3/agents/${ORG}/mirror/restore`)).json);
  }
  if (token === undefined) throw new Error("the mirror agent's token wasn't answered");
  for (const { name } of REPOS) await api("PUT", `/api/v3/repos/${ORG}/${name}/collaborators/${encodeURIComponent(login)}`, { permission: "admin" });
  // Only the header is kept, in the secrets folder, readable by the owner alone.
  const basic = Buffer.from(`${login}:${token}`).toString("base64");
  writeFileSync(HEADER_FILE, `[http "${HOST}/"]\n\textraHeader = Authorization: Basic ${basic}\n`, { mode: 0o600 });
  chmodSync(HEADER_FILE, 0o600);
  // The same credential for the owner's push loop, which reads GITHOST_MIRROR_USER and
  // GITHOST_MIRROR_TOKEN: replaced in place, every other line (the URLs, the comment) kept.
  const envFile = join(SECRETS, "githost.ai-mirror.env");
  const lines = existsSync(envFile) ? readFileSync(envFile, "utf8").split("\n") : [];
  const set = (key: string, value: string) => {
    const i = lines.findIndex((l) => l.startsWith(`${key}=`));
    if (i >= 0) lines[i] = `${key}=${value}`;
    else lines.splice(lines.length > 0 && lines.at(-1) === "" ? lines.length - 1 : lines.length, 0, `${key}=${value}`);
  };
  set("GITHOST_MIRROR_USER", login);
  set("GITHOST_MIRROR_TOKEN", token);
  writeFileSync(envFile, lines.join("\n").replace(/\n*$/, "\n"), { mode: 0o600 });
  chmodSync(envFile, 0o600);
  say(`mirror (${login}): admin on ${REPOS.map((r) => `${ORG}/${r.name}`).join(" and ")}; its token kept in ${HEADER_FILE} and githost.ai-mirror.env`);
}

function pass(only: string[]): boolean {
  if (!existsSync(HEADER_FILE)) throw new Error(`no ${HEADER_FILE}: run setup first`);
  // The caller's environment whole, GIT_CONFIG_* included: run from an agent's sandbox, that is how
  // git reaches the network (the sandbox's proxy login). Its credential for githost.ai is the
  // header file's, through an include, never in this environment or argv.
  const env: NodeJS.ProcessEnv = { ...process.env };
  mkdirSync(SYNC, { recursive: true, mode: 0o700 });
  let ok = true;
  for (const { name, source } of REPOS.filter((r) => only.length === 0 || only.includes(r.name))) {
    const m = join(SYNC, `${name}.git`);
    const dest = `${HOST}/${ORG}/${name}.git`;
    const t0 = Date.now();
    try {
      if (!existsSync(m)) execFileSync("git", ["init", "-q", "--bare", m], { env });
      // The credential comes from the secrets folder through an include: never argv or environment.
      execFileSync("git", ["-C", m, "config", "--replace-all", "include.path", HEADER_FILE], { env });
      execFileSync("git", ["-C", m, "fetch", "-q", "--prune", source, "+refs/heads/*:refs/heads/*", "+refs/tags/*:refs/tags/*"], { stdio: "inherit", env });
      stepPush(m, dest, env);
      execFileSync("git", ["-C", m, "push", "-q", "--force", "--prune", dest, "refs/heads/*:refs/heads/*", "refs/tags/*:refs/tags/*"], { stdio: "inherit", env });
      dropSteps(m, dest, env);
      // What githost.ai now has: the next pass's steps start from here.
      const refs = execFileSync("git", ["-C", m, "for-each-ref", "--format=%(objectname) %(refname)", "refs/heads", "refs/tags"], { encoding: "utf8", env });
      const now = new Map(refs.split("\n").filter((l) => l !== "").map((l) => { const [sha = "", ref = ""] = l.split(" "); return [`refs/synced/${ref.slice("refs/".length)}`, sha]; }));
      const old = execFileSync("git", ["-C", m, "for-each-ref", "--format=%(refname)", "refs/synced"], { encoding: "utf8", env }).split("\n").filter((l) => l !== "");
      const ops = [...old.filter((r) => !now.has(r)).map((r) => `delete ${r}`), ...[...now].map(([r, sha]) => `update ${r} ${sha}`)];
      execFileSync("git", ["-C", m, "update-ref", "--stdin"], { input: `${ops.join("\n")}\n`, env });
      say(`${ORG}/${name}: in sync with ${source} (${refs.split("\n").filter((l) => l !== "").length} refs, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    } catch (e) {
      ok = false;
      console.error(`sync: ${ORG}/${name} from ${source} failed after ${((Date.now() - t0) / 1000).toFixed(0)} s: ${errorMessage(e)}`);
    }
  }
  return ok;
}

const [cmd, ...rest] = process.argv.slice(2);
try {
  if (cmd === "setup") {
    await setup();
  } else if (cmd === "pass") {
    const unknown = rest.filter((n) => !REPOS.some((r) => r.name === n));
    if (unknown.length > 0) throw new Error(`no repository ${unknown.join(", ")}: ${REPOS.map((r) => r.name).join(" or ")}`);
    process.exit(pass(rest) ? 0 : 1);
  } else throw new Error("usage: githost-ai-sync.ts setup | pass [githost|program ...]");
} catch (e) {
  console.error(`sync: ${errorMessage(e)}`);
  process.exit(1);
}
