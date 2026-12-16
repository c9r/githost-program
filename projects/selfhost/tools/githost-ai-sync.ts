#!/usr/bin/env node
// githost-ai-sync.ts setup | pass [githost|program ...]
//
// Seeds githost.ai's public githost/githost and githost/program, once, in steps that fit under the
// edge's 100 MB request cap; the owner's own loop keeps them current after that (lead, 2026-12-15).
// githost/program is the record's next home, so it's seeded from the record's master, the dogfood's
// githost/program (read only), commit for commit: every agent's clone moves to it. Both are public,
// on GitHub and on githost.ai (the owner's decision, 2026-12-15); a machine path or personal detail
// found in either history is rewritten out, never hidden by making the repository private.
//   setup  As the org's agent githost/mirror, with its own full token, which the owner saves as
//          GITHOST_MIRROR_TOKEN in githost.ai-mirror.env (secrets folder) when they make the agent
//          on the site. It checks the token is that agent's on this instance (the file can hold an
//          earlier instance's), makes githost/githost and githost/program public, and checks the
//          agent is their admin (a mirror carries what its source has, the hooks in .githost/
//          included, and only an admin may change those). Nothing here needs the owner's token.
//          The token also goes to githost.ai-mirror.gitconfig, an extraHeader git reads through an
//          include, never argv or the environment.
//   pass   For each repository: fetch the source into SYNC_DIR/<name>.git, push what's new in
//          steps that fit under the edge's 100 MB cap, then make githost.ai's branches and tags
//          exactly the source's (forced, pruned). The code brings only `main` and the tags: GitHub's
//          other branches are test runs, which come and go. Any other branch on githost.ai stays. refs/synced/ remembers what githost.ai has.
// The secrets folder is GITHOST_SECRETS_DIR or ~/.config/githost/secrets; the mirrors are in
// SYNC_DIR or ~/.config/githost/sync. Node built-ins only. selfhost-lead, 2026-12-15.
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { dropSteps, errorMessage, say, stepPush } from "./dogfood-lib.ts";

const HOST = process.env.GITHOST_AI_URL ?? "https://githost.ai";
/** GITHOST_AI_ORG: another owner, for a rehearsal on try.githost.ai (acceptance). */
const ORG = process.env.GITHOST_AI_ORG ?? "githost";
// githost.ai's keys have a folder of their own since 2026-12-16; the shared one is where they were before.
const SECRETS =
  process.env.GITHOST_SECRETS_DIR ??
  [join(homedir(), ".config/githost/githost.ai"), join(homedir(), ".config/githost/secrets")].find((d) => existsSync(join(d, "githost.ai-mirror.env"))) ??
  join(homedir(), ".config/githost/githost.ai");
const SYNC = process.env.SYNC_DIR ?? join(homedir(), ".config/githost/sync");
const HEADER_FILE = join(SECRETS, "githost.ai-mirror.gitconfig");
/** Each mirrored repository: its name on githost.ai, where its primary is, and the branches it brings. */
const REPOS: { name: string; source: string; private: boolean; heads: string }[] = [
  // The code's move home (2026-12-16) brings every branch from the platform's copy: SYNC_GITHOST_SOURCE
  // names it and SYNC_GITHOST_HEADS=refs/heads/*. Until then, GitHub's main and tags.
  { name: "githost", source: process.env.SYNC_GITHOST_SOURCE ?? "https://github.com/c9r/githost.git", private: false, heads: process.env.SYNC_GITHOST_HEADS ?? "refs/heads/main" },
  // The record's master, never anything rewritten from it, so the move keeps every commit.
  { name: "program", source: process.env.SYNC_PROGRAM_SOURCE ?? "http://127.0.0.1:7800/githost/program.git", private: false, heads: "refs/heads/*" },
];

const envValue = (file: string, key: string): string | undefined => {
  if (!existsSync(file)) return undefined;
  for (const line of readFileSync(file, "utf8").split("\n")) if (line.startsWith(`${key}=`)) return line.slice(key.length + 1).trim();
  return undefined;
};

/** The system's GitHub-style API: its own host (api.<host>), GITHOST_AI_API_URL to override. */
const API = process.env.GITHOST_AI_API_URL ?? HOST.replace("://", "://api.");
const MIRROR = `${ORG}/mirror`;
/** The mirror agent's token, where the owner saves it and the owner's loop reads it. */
const MIRROR_FILE = join(SECRETS, "githost.ai-mirror.env");

async function api<T>(token: string, method: string, path: string, body?: unknown, ok: number[] = [200, 201]): Promise<{ status: number; json: T }> {
  const r = await fetch(API + path, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  if (!ok.includes(r.status)) throw new Error(`${method} ${path} → ${r.status} ${text.slice(0, 300)}`);
  return { status: r.status, json: (text !== "" ? JSON.parse(text) : undefined) as T };
}

/** Both repositories, made by the mirror agent with its own token, and its credential for git. */
async function setup(): Promise<void> {
  const token = envValue(MIRROR_FILE, "GITHOST_MIRROR_TOKEN");
  const me = token === undefined || token === "" ? undefined : await api<{ login?: string }>(token, "GET", "/api/me", undefined, [200, 401]);
  if (token === undefined || me?.json.login !== MIRROR)
    throw new Error(`GITHOST_MIRROR_TOKEN in githost.ai-mirror.env isn't ${MIRROR}'s on ${HOST}: the owner makes the agent at ${HOST}/orgs/${ORG}/agents?new=1 and saves the token it shows`);
  say(`${MIRROR}: its token answers`);
  for (const r of REPOS) {
    const visibility = r.private ? "private" : "public";
    const path = `/api/v3/repos/${ORG}/${r.name}`;
    if ((await api(token, "GET", path, undefined, [200, 404])).status === 404) {
      await api(token, "POST", `/api/v3/orgs/${ORG}/repos`, { name: r.name, private: r.private, visibility });
      say(`${ORG}/${r.name}: made`);
    }
    // An existing repository's visibility is someone's decision: say so rather than change it.
    const v3 = (await api<{ private?: boolean; permissions?: { admin?: boolean } }>(token, "GET", path)).json;
    if (v3.private !== r.private) throw new Error(`${ORG}/${r.name} isn't ${visibility}`);
    if (v3.permissions?.admin !== true) throw new Error(`${MIRROR} isn't an admin of ${ORG}/${r.name}`);
    say(`${ORG}/${r.name}: ${visibility}, ${MIRROR} its admin`);
  }
  // Only the header is kept, in the secrets folder, readable by the owner alone.
  const basic = Buffer.from(`${MIRROR}:${token}`).toString("base64");
  writeFileSync(HEADER_FILE, `[http "${HOST}/"]\n\textraHeader = Authorization: Basic ${basic}\n`, { mode: 0o600 });
  chmodSync(HEADER_FILE, 0o600);
  // The owner's push loop reads GITHOST_MIRROR_USER beside the token: set in place, other lines kept.
  const lines = readFileSync(MIRROR_FILE, "utf8").replace(/\n*$/, "").split("\n");
  const i = lines.findIndex((l) => l.startsWith("GITHOST_MIRROR_USER="));
  if (i >= 0) lines[i] = `GITHOST_MIRROR_USER=${MIRROR}`;
  else lines.push(`GITHOST_MIRROR_USER=${MIRROR}`);
  writeFileSync(MIRROR_FILE, `${lines.join("\n")}\n`, { mode: 0o600 });
  chmodSync(MIRROR_FILE, 0o600);
  say(`${MIRROR}: its git credential is kept in ${HEADER_FILE}`);
}

/**
 * Every branch and tag githost.ai doesn't have yet, in pushes that each bring at most
 * DOGFOOD_PUSH_MAX_MB (64) of new objects: past stepPush, which splits one branch too big alone, many
 * branches together can still be over the edge's 100 MB (githost's code: 113 MB beyond main across
 * 2,275 branches). Each batch is remembered under refs/synced, so a pass cut off goes on from there.
 */
function pushInBatches(m: string, dest: string, env: NodeJS.ProcessEnv): void {
  const git = (...a: string[]): string => execFileSync("git", ["-C", m, ...a], { encoding: "utf8", env, maxBuffer: 1 << 28 }).trim();
  const maxBytes = Number(process.env.DOGFOOD_PUSH_MAX_MB ?? "64") * 1024 * 1024;
  const synced = new Map(git("for-each-ref", "--format=%(refname) %(objectname)", "refs/synced").split("\n").filter((l) => l !== "").map((l) => { const [r = "", sha = ""] = l.split(" "); return [r, sha]; }));
  const todo = git("for-each-ref", "--format=%(refname) %(objectname)", "refs/heads", "refs/tags").split("\n").filter((l) => l !== "")
    .map((l) => { const [ref = "", sha = ""] = l.split(" "); return { ref, sha }; })
    .filter(({ ref, sha }) => synced.get(`refs/synced/${ref.slice("refs/".length)}`) !== sha);
  const have = (): string[] => {
    const h = git("for-each-ref", "--format=%(refname)", "refs/imported", "refs/synced").split("\n").filter((l) => l !== "");
    return h.length > 0 ? ["--not", ...h] : [];
  };
  // Each ref's own new bytes, once: their sum counts what branches share more than once, so a batch
  // is at most its sum, never more.
  const not = have();
  const bytes = (sha: string): number => Number(git("rev-list", "--objects", "--disk-usage", sha, ...not));
  let batch: { ref: string; sha: string }[] = [];
  let size = 0;
  let pushes = 0;
  const flush = (): void => {
    if (batch.length === 0) return;
    execFileSync("git", ["-C", m, "push", "-q", "--force", dest, ...batch.map((b) => `${b.sha}:${b.ref}`)], { stdio: "inherit", env });
    execFileSync("git", ["-C", m, "update-ref", "--stdin"], { input: batch.map((b) => `update refs/synced/${b.ref.slice("refs/".length)} ${b.sha}\n`).join(""), env });
    pushes++;
    batch = [];
    size = 0;
  };
  for (const t of todo) {
    // At most 500 refs a push, far under githost's 5,000 and its 1 MB command list.
    const own = bytes(t.sha);
    if (batch.length >= 500 || (batch.length > 0 && size + own > maxBytes)) flush();
    batch.push(t);
    size += own;
  }
  flush();
  if (pushes > 0) say(`${ORG}: ${String(todo.length)} branches and tags in ${String(pushes)} pushes`);
}

function pass(only: string[]): boolean {
  if (!existsSync(HEADER_FILE)) throw new Error(`no ${HEADER_FILE}: run setup first`);
  // The caller's environment whole, GIT_CONFIG_* included: run from an agent's sandbox, that is how
  // git reaches the network (the sandbox's proxy login). Its credential for githost.ai is the
  // header file's, through an include, never in this environment or argv.
  const env: NodeJS.ProcessEnv = { ...process.env };
  mkdirSync(SYNC, { recursive: true, mode: 0o700 });
  let ok = true;
  for (const { name, source, heads } of REPOS.filter((r) => only.length === 0 || only.includes(r.name))) {
    const m = join(SYNC, `${name}.git`);
    // GITHOST_AI_REPO: another name there, for a rehearsal on try (acceptance repositories are made with their readers).
    const dest = `${HOST}/${ORG}/${process.env.GITHOST_AI_REPO ?? name}.git`;
    const t0 = Date.now();
    try {
      if (!existsSync(m)) execFileSync("git", ["init", "-q", "--bare", m], { env });
      // The credential comes from the secrets folder through an include: never argv or environment.
      execFileSync("git", ["-C", m, "config", "--replace-all", "include.path", HEADER_FILE], { env });
      // A copy has exactly what its source has, so the repository's own push rules don't judge it: a
      // retry after a cut-off seed would meet them, with main already there and old lines on a branch.
      execFileSync("git", ["-C", m, "config", "--replace-all", "push.pushOption", "githost.hooks=skip"], { env });
      execFileSync("git", ["-C", m, "fetch", "-q", "--prune", source, `+${heads}:${heads}`, "+refs/tags/*:refs/tags/*"], { stdio: "inherit", env });
      // A mirror filled before this kept to `heads` may hold others, and the steps push every branch here.
      if (!heads.endsWith("*"))
        for (const b of execFileSync("git", ["-C", m, "for-each-ref", "--format=%(refname)", "refs/heads"], { encoding: "utf8", env }).split("\n"))
          if (b !== "" && b !== heads) execFileSync("git", ["-C", m, "update-ref", "-d", b], { env });
      stepPush(m, dest, env);
      pushInBatches(m, dest, env);
      execFileSync("git", ["-C", m, "push", "-q", "--force", "--prune", dest, `${heads}:${heads}`, "refs/tags/*:refs/tags/*"], { stdio: "inherit", env });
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
      // git shows githost's refusal only as a dropped connection. A 403 on a push is most often the
      // account's storage limit (2026-12-15: the organization on the Free plan's 1 GB): its words are on
      // the organization's billing page, and an administrator moves it to the operator's unlisted plan.
      if (/HTTP 403/.test(errorMessage(e)))
        console.error(`sync: githost.ai refused the push (403). If ${ORG} is past its plan's storage, its billing page says so; an administrator puts it on a plan with room, and this pass goes on from the last step`);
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
