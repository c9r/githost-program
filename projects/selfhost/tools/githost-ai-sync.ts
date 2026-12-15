#!/usr/bin/env node
// githost-ai-sync.ts setup --owner LOGIN | pass [githost|program ...]
//
// Seeds githost.ai's public githost/githost and githost/program, once, in steps that fit under the
// edge's 100 MB request cap; the owner's own loop keeps them current after that (lead, 2026-12-15).
// githost/program is public, so it only ever gets the published history: github.com/c9r/githost-program,
// which publish/program.sh rewrites (home path, personal details). Never the raw record.
//   setup  With githost.ai's administrator token (ACCEPTANCE_TOKEN in githost-gateway.prod.env),
//          after the owner has claimed the instance: org `githost` with the owner as its owner, the
//          repositories githost/githost and githost/program, and the agent `mirror` with
//          admin on just those two (a mirror carries what its source has, the hooks in .githost/
//          included, and only an admin may change those). Its token goes to the secrets folder as githost.ai-mirror.gitconfig,
//          an extraHeader git reads through an include, never through argv or the environment.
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
const REPOS: { name: string; source: string }[] = [
  { name: "githost", source: process.env.SYNC_GITHOST_SOURCE ?? "http://127.0.0.1:7711/git/githost.git" },
  // Public: only the rewritten, published history, and deliberately no override.
  { name: "program", source: "https://github.com/c9r/githost-program.git" },
];

const envValue = (file: string, key: string): string | undefined => {
  if (!existsSync(file)) return undefined;
  for (const line of readFileSync(file, "utf8").split("\n")) if (line.startsWith(`${key}=`)) return line.slice(key.length + 1).trim();
  return undefined;
};

async function api<T>(method: string, path: string, body?: unknown, ok: number[] = [200, 201, 204]): Promise<{ status: number; json: T }> {
  const token = envValue(join(SECRETS, "githost-gateway.prod.env"), "ACCEPTANCE_TOKEN");
  if (token === undefined) throw new Error(`no ACCEPTANCE_TOKEN in ${join(SECRETS, "githost-gateway.prod.env")}`);
  const r = await fetch(HOST + path, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  if (!ok.includes(r.status)) throw new Error(`${method} ${path} → ${r.status} ${text.slice(0, 300)}`);
  return { status: r.status, json: (text !== "" ? JSON.parse(text) : undefined) as T };
}

async function setup(owner: string): Promise<void> {
  const acct = await api<{ type?: string }>("GET", `/api/admin/accounts/${owner}`, undefined, [200, 404]);
  if (acct.status === 404) throw new Error(`${owner} has no account on ${HOST} yet: the owner claims the instance first`);
  if ((await api("GET", `/api/orgs/${ORG}`, undefined, [200, 404])).status === 404) {
    await api("POST", "/api/orgs", { login: ORG, baseRole: "read" });
    say(`org ${ORG}: made`);
  }
  await api("PUT", `/api/admin/orgs/${ORG}/members/${owner}`, { role: "owner" });
  const teams = new Set((await api<{ slug: string }[]>("GET", `/api/orgs/${ORG}/teams`)).json.map((t) => t.slug));
  if (!teams.has("mirror")) await api("POST", `/api/orgs/${ORG}/teams`, { name: "mirror", slug: "mirror" });
  for (const { name } of REPOS) {
    const full = encodeURIComponent(`${ORG}/${name}`);
    if ((await api("GET", `/api/repos/${full}`, undefined, [200, 404])).status === 404) {
      await api("POST", "/api/repos", { name, owner: ORG, visibility: "public" });
      say(`${ORG}/${name}: made, public`);
    }
    const v3 = (await api<{ private?: boolean }>("GET", `/api/v3/repos/${ORG}/${name}`)).json;
    if (v3.private !== false) throw new Error(`${ORG}/${name} isn't public`);
    await api("PUT", `/api/repos/${full}/teams/mirror`, { role: "admin" });
  }
  if ((await api("GET", "/api/admin/accounts/mirror", undefined, [200, 404])).status === 404)
    await api("POST", "/api/principals", { name: "mirror", kind: "agent", owner: ORG, fullName: "Mirror of the local primaries" });
  await api("PUT", `/api/admin/orgs/${ORG}/members/mirror`, { role: "member" });
  await api("PUT", `/api/orgs/${ORG}/teams/mirror/members/mirror`);
  // A fresh token each setup; only its header is kept, in the secrets folder, readable by the owner alone.
  const token = (await api<{ token: string }>("POST", "/api/principals/mirror/token")).json.token;
  const basic = Buffer.from(`mirror:${token}`).toString("base64");
  writeFileSync(HEADER_FILE, `[http "${HOST}/"]\n\textraHeader = Authorization: Basic ${basic}\n`, { mode: 0o600 });
  chmodSync(HEADER_FILE, 0o600);
  // The same credential as NAME=value lines, for the owner's push loop.
  const envFile = join(SECRETS, "githost.ai-mirror.env");
  writeFileSync(envFile, `GITHOST_AI_MIRROR_USER=mirror\nGITHOST_AI_MIRROR_TOKEN=${token}\n`, { mode: 0o600 });
  chmodSync(envFile, 0o600);
  say(`mirror: token kept as a git header in ${HEADER_FILE}; ${REPOS.map((r) => `${ORG}/${r.name}`).join(" and ")} ready`);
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
      const now = new Map(refs.split("\n").filter((l) => l !== "").map((l) => { const [sha, ref] = l.split(" "); return [`refs/synced/${ref.slice("refs/".length)}`, sha]; }));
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
    const i = rest.indexOf("--owner");
    const owner = i >= 0 ? rest[i + 1] : undefined;
    if (owner === undefined || owner === "") throw new Error("setup --owner LOGIN: the owner's githost.ai login, after they've claimed it");
    await setup(owner);
  } else if (cmd === "pass") {
    const unknown = rest.filter((n) => !REPOS.some((r) => r.name === n));
    if (unknown.length > 0) throw new Error(`no repository ${unknown.join(", ")}: ${REPOS.map((r) => r.name).join(" or ")}`);
    process.exit(pass(rest) ? 0 : 1);
  } else throw new Error("usage: githost-ai-sync.ts setup --owner LOGIN | pass [githost|program ...]");
} catch (e) {
  console.error(`sync: ${errorMessage(e)}`);
  process.exit(1);
}
