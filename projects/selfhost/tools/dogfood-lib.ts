// Shared by dogfood-setup.ts and dogfood-enroll.ts: the instance's address and administrator
// token from the dogfood ROOT these copies live in (ROOT/tools, put there by dogfood.sh install;
// run them from there only), a JSON API client, and enrollment.
// Node built-ins only. selfhost (sh-dogfood), 2026-12-12.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import type { Stats } from "node:fs";
import { appendFileSync, chmodSync, closeSync, constants, existsSync, lstatSync, mkdirSync, openSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The program's record: this program repository, under an org named for the program (owner,
// 2026-12-12: githost hosts agents' record of work; githost's own code stays where it is).
export const ORG = "githost";
export const REPO = `${ORG}/program`;

/** A string that is set and not empty, or undefined: how an unset or empty variable reads. */
export function nonEmpty(s: string | undefined): string | undefined {
  return s !== undefined && s !== "" ? s : undefined;
}

/** What a caught value says: its message when it is an Error, else the value as text. */
export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** dogfood.env as an object (PORT, CACHE, OWNER, …). */
export function readEnv(root: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const l of readFileSync(join(root, "dogfood.env"), "utf8").split("\n")) {
    const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
    if (m?.[1] !== undefined) env[m[1]] = m[2] ?? "";
  }
  return env;
}

/** Sets KEY=value in dogfood.env (replacing a line, or appending one). */
export function setEnv(root: string, key: string, value: string): void {
  const p = join(root, "dogfood.env");
  const lines = readFileSync(p, "utf8").replace(/\n$/, "").split("\n").filter((l) => !l.startsWith(`${key}=`));
  writeFileSync(p, `${[...lines, `${key}=${value}`].join("\n")}\n`);
}

/**
 * An answer from the instance: its status, and its body as JSON (as text when it isn't JSON, and
 * undefined when empty). `T` is what the caller says that endpoint answers: the one place a parsed
 * body is typed. An answer that isn't the usual one (a 404, say) is for the status to tell apart.
 */
export interface Answer<T> {
  status: number;
  json: T;
}

/** Calls the instance's API as the administrator (or `auth`); throws on a status not in `ok`. */
export type Api = <T = unknown>(method: string, path: string, body?: unknown, opts?: { ok?: number[]; auth?: string }) => Promise<Answer<T>>;

export interface Instance {
  root: string;
  env: Record<string, string>;
  url: string;
  api: Api;
  agentsDir: string | undefined;
}

/** The ROOT this copy lives in: ROOT/tools/.. (DOGFOOD_ROOT overrides, for tests). */
export function instance(): Instance {
  const root = resolve(nonEmpty(process.env.DOGFOOD_ROOT) ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
  if (!existsSync(join(root, "dogfood.env"))) throw new Error(`${root} isn't a dogfood ROOT: run ROOT/tools/<this script>, as installed by dogfood.sh install`);
  const env = readEnv(root);
  const url = nonEmpty(process.env.DOGFOOD_URL) ?? `http://127.0.0.1:${env.PORT}`;
  // The administrator: ACCEPTANCE_TOKEN as serve has it, or GITHOST_TOKEN for an admin person's token.
  const token = nonEmpty(process.env.GITHOST_TOKEN) ?? readFileSync(join(root, "secrets/acceptance-token"), "utf8").trim();
  const api: Api = async <T>(method: string, path: string, body?: unknown, { ok = [200, 201, 204], auth }: { ok?: number[]; auth?: string } = {}) => {
    // A connection that fails outright (the instance busy after a large import, or restarting)
    // is retried for half a minute; an answer of any status is not.
    let r: Response;
    for (let i = 0; ; i++) {
      try {
        r = await fetch(url + path, {
          method,
          headers: { authorization: auth ?? `Bearer ${token}`, ...(body !== undefined ? { "content-type": "application/json" } : {}) },
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        break;
      } catch (e) {
        if (i >= 10) throw new Error(`${method} ${path}: ${errorMessage(e)} (${url} not answering)`);
        await new Promise((res) => setTimeout(res, 3000));
      }
    }
    const text = await r.text();
    const json: unknown = text !== "" ? (() => { try { return JSON.parse(text); } catch { return text; } })() : undefined;
    if (!ok.includes(r.status)) throw new Error(`${method} ${path} → ${r.status} ${text.slice(0, 400)}`);
    return { status: r.status, json: json as T };
  };
  // Where each agent's folder is (dogfood.env AGENTS_DIR, set at install from the run it came from).
  const agentsDir = nonEmpty(process.env.DOGFOOD_AGENTS_DIR) ?? nonEmpty(env.AGENTS_DIR);
  return { root, env, url, api, agentsDir };
}

export const say = (s: string): void => console.log(`dogfood: ${s}`);

/**
 * The environment git runs in here: the caller's, without any GIT_CONFIG_* entries. The mirror's
 * credentials live in ROOT/mirror.git's own config (mirrorAuth), never in git's environment or argv,
 * and nothing the caller's environment carries reconfigures the dogfood's git.
 */
export function gitEnv(): NodeJS.ProcessEnv {
  const out: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(process.env)) if (!/^GIT_CONFIG_(COUNT|KEY_\d+|VALUE_\d+|PARAMETERS)$/.test(k)) out[k] = v;
  return out;
}

/** A config file's quoted value or subsection: backslashes and double quotes escaped. */
const quoted = (s: string): string => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

/** Sets http.<url>.extraHeader in a repository's config file by writing the file, so the value is never in a git child's argv. */
function setExtraHeader(repo: string, url: string, header: string): void {
  // Drop any earlier one, so a rerun sends one header, not two. Only the url is in argv.
  try {
    execFileSync("git", ["-C", repo, "config", "--remove-section", `http.${url}`], { stdio: "ignore", env: gitEnv() });
  } catch {
    // No such section yet.
  }
  appendFileSync(join(repo, "config"), `[http ${quoted(url)}]\n\textraHeader = ${quoted(header)}\n`);
}

/**
 * The mirror's credentials, kept in ROOT/mirror.git's own config as dogfood.sh's mirror_auth keeps
 * them (same keys): githost's mirror token for this instance (`instanceOrigin`, such as
 * http://127.0.0.1:7800), and the record's credential when `recordOrigin` is http(s) and
 * ROOT/secrets/record-auth has one. Returns the mirror's path.
 */
export function mirrorAuth(root: string, instanceOrigin: string, mirrorToken: string, recordOrigin: string): string {
  const m = join(root, "mirror.git");
  if (!existsSync(m)) execFileSync("git", ["init", "-q", "--bare", m], { stdio: "inherit", env: gitEnv() });
  setExtraHeader(m, `${instanceOrigin}/`, `Authorization: Basic ${Buffer.from(`mirror:${mirrorToken}`).toString("base64")}`);
  const authFile = join(root, "secrets/record-auth");
  if (/^https?:/.test(recordOrigin) && existsSync(authFile)) {
    let a = (readFileSync(authFile, "utf8").split("\n")[0] ?? "").trim();
    if (a !== "") {
      if (a.startsWith("Authorization:")) a = a.slice("Authorization:".length).trimStart();
      setExtraHeader(m, recordOrigin, `Authorization: ${a}`);
    }
  }
  return m;
}

/**
 * The first import: every branch and tag of the record (`origin`) into the mirror, then pushed to
 * the instance's repository (`pushUrl`) as the mirror, with the credentials mirrorAuth kept.
 * Returns how many branches and tags it carried.
 */
export function importRecord(mirror: string, origin: string, pushUrl: string): number {
  const env = gitEnv();
  execFileSync("git", ["-C", mirror, "fetch", "-q", "--prune", origin, "+refs/heads/*:refs/heads/*", "+refs/tags/*:refs/tags/*"], { stdio: "inherit", env });
  stepPush(mirror, pushUrl);
  execFileSync("git", ["-C", mirror, "push", "-q", pushUrl, "refs/heads/*:refs/heads/*", "refs/tags/*:refs/tags/*"], { stdio: "inherit", env });
  dropSteps(mirror, pushUrl);
  return execFileSync("git", ["-C", mirror, "for-each-ref", "--format=x", "refs/heads", "refs/tags"], { encoding: "utf8", env }).split("\n").filter((l) => l !== "").length;
}

/**
 * Pushes every branch of the bare repository `mirror` to pushUrl in steps no larger than
 * DOGFOOD_PUSH_MAX_MB (64) of new objects, so no single push meets the edge's request-body cap
 * (100 MB on Free and Pro zones): the program's record is over a gigabyte, mostly design
 * screenshots, and one merge can bring in 200 MB through its second parent. Each branch's history
 * is climbed in topological order (every commit after its parents), pushing the furthest commit
 * whose new objects fit to a step ref of its own, refs/heads/import/<n>, so the instance keeps
 * advertising each step and the next push sends only what's new. What the instance already has is
 * refs/imported/ (this import's steps) and refs/synced/ (what a sync pass last pushed), both in
 * `mirror`; a run after an interruption carries on from them. The caller pushes the real refs
 * afterwards, then dropSteps.
 */
export function stepPush(mirror: string, pushUrl: string, env: NodeJS.ProcessEnv = gitEnv()): void {
  const git = (...a: string[]): string => execFileSync("git", ["-C", mirror, ...a], { encoding: "utf8", env, maxBuffer: 1 << 28 }).trim();
  const maxBytes = Number(process.env.DOGFOOD_PUSH_MAX_MB ?? "64") * 1024 * 1024;
  const not = (): string[] => {
    const have = git("for-each-ref", "--format=%(refname)", "refs/imported", "refs/synced").split("\n").filter((l) => l !== "");
    return have.length > 0 ? ["--not", ...have] : [];
  };
  const newBytes = (c: string): number => Number(git("rev-list", "--objects", "--disk-usage", c, ...not()));
  // A branch whose tip githost.ai already has (refs/synced) brings nothing: skipping it keeps a pass over
  // thousands of branches (githost's code, 2,275) from asking git about each one.
  const synced = new Set(git("for-each-ref", "--format=%(refname) %(objectname)", "refs/synced/heads").split("\n").filter((l) => l !== "").map((l) => l.replace("refs/synced/heads/", "")));
  const branches = git("for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((l) => l !== "" && !synced.has(l)).map((l) => l.split(" ")[0] ?? "");
  branches.sort((a, b) => (a === "main" ? -1 : b === "main" ? 1 : a.localeCompare(b)));
  let n = git("for-each-ref", "--format=x", "refs/imported").split("\n").filter((l) => l !== "").length;
  for (const b of branches) {
    const left = (): string[] => git("rev-list", "--topo-order", "--reverse", `refs/heads/${b}`, ...not()).split("\n").filter((l) => l !== "");
    let todo = left();
    if (todo.length > 0 && newBytes(`refs/heads/${b}`) <= maxBytes) continue; // fits whole: the caller's push takes it
    let step = 64;
    while (todo.length > 0) {
      const at = Math.min(step, todo.length) - 1;
      const commit = todo[at] ?? "";
      const size = newBytes(commit);
      if (size > maxBytes && step > 1) {
        step = Math.max(1, Math.floor(step / 2));
        continue;
      }
      if (size > maxBytes) throw new Error(`commit ${commit} alone brings ${(size / 1048576).toFixed(0)} MB of new objects, over the ${maxBytes / 1048576} MB a push may carry`);
      n += 1;
      execFileSync("git", ["-C", mirror, "push", "-q", pushUrl, `${commit}:refs/heads/import/${n}`], { stdio: "inherit", env });
      git("update-ref", `refs/imported/${n}`, commit);
      todo = left();
      step = Math.min(step * 2, 1024);
    }
  }
}

/** Deletes stepPush's step refs on the instance and forgets them here. */
export function dropSteps(mirror: string, pushUrl: string, env: NodeJS.ProcessEnv = gitEnv()): void {
  const refs = execFileSync("git", ["-C", mirror, "for-each-ref", "--format=%(refname)", "refs/imported"], { encoding: "utf8", env }).split("\n").filter((l) => l !== "");
  if (refs.length === 0) return;
  // Only the step refs the instance still has: a pruning push of the real refs has usually deleted
  // them already, and a delete of a ref that's gone is refused by some servers (githost answered
  // "nothing to do" where stock git warns and accepts).
  const there = new Set(
    execFileSync("git", ["-C", mirror, "ls-remote", pushUrl, "refs/heads/import/*"], { encoding: "utf8", env })
      .split("\n")
      .filter((l) => l !== "")
      .map((l) => l.split("\t")[1]),
  );
  const drop = refs.map((r) => `refs/heads/import/${r.slice("refs/imported/".length)}`).filter((r) => there.has(r));
  if (drop.length > 0) execFileSync("git", ["-C", mirror, "push", "-q", pushUrl, ...drop.map((r) => `:${r}`)], { stdio: "inherit", env });
  for (const r of refs) execFileSync("git", ["-C", mirror, "update-ref", "-d", r], { env });
}

// Enrollment runs as the owner, unsandboxed, in folders the agents control: an agent can plant a
// symlink where we read or write (its token pointing at the admin token, its gitconfig at a file of
// the owner's). So: no symlink anywhere on the path, the directory's real path exactly where it
// should be, reads that don't follow links, and writes to a fresh name renamed over the target
// (rename replaces a link; it never follows one). A swap between our check and our write is still
// possible for a determined agent, since we share a uid with it; the checks make it a race against
// a short window instead of a plant.
export const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;

/** <agents>/<name>/<sub> (.githost), checked: made if missing; refused if anything on the way is a link. */
export function agentDir(agentsDir: string, name: string, sub = ".githost"): string {
  if (!LOGIN.test(name)) throw new Error(`${JSON.stringify(name)} isn't a plain login`);
  if (!/^\.githost[A-Za-z0-9.-]*$/.test(sub)) throw new Error(`${JSON.stringify(sub)} isn't a .githost folder name`);
  const base = realpathSync(agentsDir);
  const want = join(base, name, sub);
  for (const p of [join(base, name), want]) {
    let st: Stats | undefined;
    try {
      st = lstatSync(p);
    } catch {}
    if (st === undefined) mkdirSync(p, { mode: 0o700 });
    else if (st.isSymbolicLink() || !st.isDirectory()) throw new Error(`refusing ${p}: it is ${st.isSymbolicLink() ? "a symlink" : "not a directory"}`);
  }
  if (realpathSync(want) !== want) throw new Error(`refusing ${want}: it resolves to ${realpathSync(want)}`);
  return want;
}

/** A regular file's contents, or undefined (missing, a link, anything else): never follows a link. */
export function readPlain(path: string): string | undefined {
  let fd: number;
  try {
    fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  } catch {
    return undefined;
  }
  try {
    return readFileSync(fd, "utf8");
  } finally {
    closeSync(fd);
  }
}

/** Write a fresh file (wx: never an existing one, never through a link), then rename it into place. */
export function writeSecret(dir: string, file: string, content: string): void {
  const tmp = join(dir, `.${file}.${randomBytes(6).toString("hex")}`);
  writeFileSync(tmp, content, { mode: 0o600, flag: "wx" });
  try {
    chmodSync(tmp, 0o600);
    renameSync(tmp, join(dir, file));
  } catch (e) {
    try { unlinkSync(tmp); } catch {}
    throw e;
  }
}

/** An account as /api/admin/accounts answers. */
export interface Account {
  type: string;
  owner?: string | null | undefined; // null on the wire when it has none
  siteAdmin?: boolean | undefined;
}
/** Who a token is, as /api/me answers. */
export interface Me {
  login: string;
  kind: string;
  name?: string | undefined;
  admin?: boolean | undefined;
}

/**
 * An agent's identity on dogfood: a Bot of org `githost` (as `mirror` is), a member of it (an owner of
 * it with `orgOwner`), in team `agents` (or `maintainers`), and its token in its own folder:
 * <agents>/<name>/.githost/{token, git-credentials, gitconfig}. Idempotent: an agent that exists
 * keeps its token if its folder has a working one; `rotate` (or a missing or dead token) mints a
 * new one, which ends the old. Of the org, not the owner's: an agent's agents share its owner,
 * and only the org's own agents join the org without an invitation, so the workers lead makes
 * (dogfood-mint.ts) join at once, with nobody outside lead's sandbox to accept for them.
 */
export async function enroll(
  I: Instance,
  name: string,
  { team = "agents", orgOwner = false, rotate = false }: { team?: string; orgOwner?: boolean; rotate?: boolean } = {},
): Promise<string> {
  const { api, env, url, agentsDir } = I;
  if (nonEmpty(env.OWNER) === undefined) throw new Error("dogfood.env has no OWNER: run dogfood-setup.ts first");
  if (agentsDir === undefined) throw new Error("no AGENTS_DIR in dogfood.env (or DOGFOOD_AGENTS_DIR): where are the agents' folders?");
  const dir = agentDir(agentsDir, name);
  const tokenFile = join(dir, "token");
  let token: string;
  const acct = await api<Account>("GET", `/api/admin/accounts/${name}`, undefined, { ok: [200, 404] });
  if (acct.status === 404) {
    token = (await api<{ token: string }>("POST", "/api/principals", { name, kind: "agent", owner: ORG })).json.token;
    say(`${name}: made (an agent of ${ORG})`);
  } else {
    if (acct.json.type !== "Bot") throw new Error(`${name} exists and isn't an agent (${acct.json.type})`);
    if (acct.json.owner?.toLowerCase() !== ORG)
      throw new Error(`${name} is ${acct.json.owner ?? "nobody"}'s agent, not ${ORG}'s: the agents it makes would wait on invitations. Enroll another name.`);
    const kept = rotate ? undefined : nonEmpty(readPlain(tokenFile)?.trim());
    // Kept only if it is this agent's own token: any other that works (the admin's, another
    // agent's) must never be written into this agent's folder.
    const me = kept !== undefined ? await api<Me>("GET", "/api/me", undefined, { ok: [200, 401], auth: `Bearer ${kept}` }) : undefined;
    const works = me !== undefined && me.status === 200 && (me.json.login === name || me.json.login === `${ORG}/${name}`) && me.json.kind === "agent";
    if (kept !== undefined && works) {
      token = kept;
      say(`${name}: exists, its token works`);
    } else {
      token = (await api<{ token: string }>("POST", `/api/principals/${name}/token`)).json.token;
      say(`${name}: exists, new token${rotate ? "" : " (none in its folder, or it no longer worked)"}`);
    }
  }
  await api("PUT", `/api/admin/orgs/${ORG}/members/${name}`, { role: orgOwner ? "owner" : "member" });
  await api("PUT", `/api/orgs/${ORG}/teams/${team}/members/${name}`);
  const host = new URL(url);
  agentDir(agentsDir, name); // again, just before writing
  writeSecret(dir, "token", `${token}\n`);
  // Percent-encoded, as git's credential store reads them: a token ends with its agent's login,
  // which for a scoped agent (githost/lead) has a slash that would otherwise end the URL's user part.
  writeSecret(dir, "git-credentials", `${host.protocol}//${encodeURIComponent(name)}:${encodeURIComponent(token)}@${host.host}\n`);
  writeSecret(
    dir,
    "gitconfig",
    `# git config --global include.path ${join(dir, "gitconfig")}\n[credential "${url}"]\n\thelper = store --file=${join(dir, "git-credentials")}\n\tusername = ${name}\n`,
  );
  say(`${name}: ${orgOwner ? "owner of" : "member of"} ${ORG}, team ${team}; token in ${tokenFile}`);
  return token;
}
