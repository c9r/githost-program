#!/usr/bin/env node
// record-removed.ts BASE_URL OWNER/REPO WORK [MINUTES] [WAYS]
//
// Whether something rewritten out of a public repository is really gone once its kept tip is expired
// (selfhost-lead: the record isn't seeded on githost.ai until this has been seen to work). Twice in a
// row, since storage cleanup may have run just before: pushes a commit holding a made-up secret,
// rewrites it away, shows what a signed-out visitor can still read, removes the kept tip with
// OWNER_TOKEN, then tries every way a visitor has, every 5 s for MINUTES (default 5). WAYS names how each
// round removes it, default `one,one`: `one` (DELETE …/archived-refs?archive=NAME, a repository's admin),
// `all` (the same with ?all=1) or `site` (a site administrator's POST /api/admin/repos/:repo/kept/expire). Ways in: git by SHA, the API's commit and file,
// the web page, the list of kept tips, and once, before and after, a whole plain clone.
// A round's way may add how the removal is set up to meet a fault plat-pack fixed: `one+merged` pushes
// MERGE_PUSHES (default 9) small commits after the secret, one push each, and waits MERGE_WAIT s (default 120)
// so a repack merges the secret's pack into another before the removal; `one+waiting` first removes a decoy's
// kept tip, so a rewrite is pending when the secret's removal is asked for.
// On try.githost.ai it runs as an acceptance agent from try's get.ts (GITHOST_AGENT_ENV, the .env it wrote),
// the administrator of its repository; ways `one` and `all` only. Acceptance repositories are always private,
// so there the visitor is a reader, another acceptance agent (GITHOST_VISITOR_ENV, its .env) granted read when
// the repository was made (POST /acceptance/repos {readers}): every way a signed-out visitor has, with its token.
// Seed the repository first (a full-size run wants the record's history in it).
// On githost.ai it runs as githost/mirror (GITHOST_MIRROR_TOKEN in githost.ai-mirror.env), an admin of both
// repositories, never with the owner's token, and only the way `one`: `all` and `site` would take every
// kept tip there. Each round's scratch branch, `removed-…`, holds made-up text and is deleted at the end.
// Node built-ins only. sh-sysdog, 2026-12-15.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const [baseArg, repo, workArg, minutesArg, waysArg] = process.argv.slice(2);
if (baseArg === undefined || repo === undefined || workArg === undefined) {
  console.error("usage: node record-removed.ts BASE_URL OWNER/REPO WORK [MINUTES] [one,all,site,…]");
  process.exit(2);
}
const base = baseArg.replace(/\/+$/, "");
const local = ["127.0.0.1", "localhost"].includes(new URL(base).hostname);
const onTry = base === "https://try.githost.ai";
if (!local && !onTry && base !== "https://githost.ai") throw new Error(`refusing ${base}: githost.ai, try.githost.ai or an instance on this machine`);
const rounds = (waysArg ?? "one,one").split(",").map((w) => {
  const [by = "", setup = ""] = w.split("+");
  if (!["one", "all", "site"].includes(by) || !["", "merged", "waiting"].includes(setup)) throw new Error(`no way ${w}`);
  return { by, setup };
});
if (!local && !onTry && rounds.some((w) => w.by !== "one" || w.setup !== "")) throw new Error("on githost.ai, only `one`: the others take every kept tip");
if (onTry && rounds.some((w) => w.by === "site")) throw new Error("on try, no `site`: an acceptance agent isn't a site administrator");
const api = local ? base : base.replace("://", "://api.");
const work = resolve(workArg);
const secrets =
  process.env.GITHOST_SECRETS_DIR ??
  (!local && existsSync(join(homedir(), ".config/githost/githost.ai/githost.ai-mirror.env")) ? join(homedir(), ".config/githost/githost.ai") : join(homedir(), ".config/githost/secrets"));
// A local instance is plain HTTP: never send it githost.ai's keys.
if (local && resolve(secrets).includes("githost.ai")) throw new Error(`a local run doesn't read ${secrets}: githost.ai's keys would go over plain HTTP`);
const agentEnv = process.env.GITHOST_AGENT_ENV ?? "";
if (onTry && !agentEnv.startsWith("/")) throw new Error("on try, GITHOST_AGENT_ENV names the .env try's get.ts wrote");
const [file, key] = onTry ? [agentEnv, "GITHOST_TOKEN="] : local ? ["githost.ai-owner.env", "OWNER_TOKEN="] : ["githost.ai-mirror.env", "GITHOST_MIRROR_TOKEN="];
const admin = readFileSync(onTry ? file : join(secrets, file), "utf8").split("\n").find((l) => l.startsWith(key))?.slice(key.length).trim() ?? "";
if (admin === "") throw new Error(`no ${key.slice(0, -1)} in ${file}`);
// Its git credential, in the secrets folder and gone at the end: never argv or the environment.
const cfg = onTry ? `${agentEnv}.record-removed.gitconfig` : join(secrets, "record-removed.gitconfig");
/** Basic auth's user: an acceptance agent's own login on try (acceptance/<name> is its repository). */
const user = onTry ? `acceptance-agents/${repo.split("/")[1] ?? ""}` : "x";
const url = `${base}/${repo}.git`;
/** A fetch of a commit that's gone can be left without an end, so git gets this long. */
const GIT_MS = 10 * 60_000;
const FETCH_MS = 30_000;
const git = (config: string, ...a: string[]): { code: number; out: string } => {
  const r = spawnSync("git", a, {
    encoding: "utf8",
    timeout: GIT_MS,
    env: { ...process.env, GIT_CONFIG_GLOBAL: config, GIT_TERMINAL_PROMPT: "0", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@test.invalid", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@test.invalid" },
  });
  return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}`.trim() };
};
/** On try, the reader who stands for a visitor: its token, and its git credential beside its .env, gone at the end. */
const visitorFile = process.env.GITHOST_VISITOR_ENV ?? "";
if (onTry && !visitorFile.startsWith("/")) throw new Error("on try, GITHOST_VISITOR_ENV names a reader's .env from try's get.ts");
const reader = onTry ? (readFileSync(visitorFile, "utf8").split("\n").find((l) => l.startsWith("GITHOST_TOKEN="))?.slice("GITHOST_TOKEN=".length).trim() ?? "") : "";
const readerCfg = onTry ? `${visitorFile}.record-removed.gitconfig` : "/dev/null";
/** A visitor's git: signed out (on try, the reader), no system or global config, and none of this environment but the proxy's. */
const visitorEnv = {
  PATH: process.env.PATH ?? "",
  HOME: resolve(workArg),
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: readerCfg,
  GIT_TERMINAL_PROMPT: "0",
  // The proxy's, which in an agent's sandbox includes git's way through it (GIT_CONFIG_PARAMETERS:
  // the proxy's login, never githost's credential): without it git can't reach githost at all.
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(https?|no|all)_proxy$/i.test(k) || k === "GIT_CONFIG_PARAMETERS")),
};
const visitor = (...a: string[]): { code: number; out: string } => {
  const r = spawnSync("git", a, { encoding: "utf8", timeout: GIT_MS, env: visitorEnv });
  return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}`.trim() };
};
const must = (r: { code: number; out: string }): string => {
  if (r.code !== 0) throw new Error(r.out);
  return r.out;
};
/** A visitor's read. A connection that drops or never answers is status 0: it proves nothing either way. */
const get = async (path: string): Promise<{ status: number; text: string }> => {
  try {
    const r = await fetch(`${path.startsWith("/api/") ? api : base}${path}`, { redirect: "manual", headers: reader === "" ? {} : { authorization: `Bearer ${reader}` }, signal: AbortSignal.timeout(30_000) });
    return { status: r.status, text: await r.text() };
  } catch {
    return { status: 0, text: "" };
  }
};

let stalled = 0;

/** Whether a plain signed-out clone, which gets the stored packs whole, holds `sha` among them. */
function carries(sha: string): boolean {
  const c = join(work, "whole");
  rmSync(c, { recursive: true, force: true });
  must(visitor("clone", "-q", "--bare", url, c));
  const held = visitor("-C", c, "cat-file", "-e", sha).code === 0;
  rmSync(c, { recursive: true, force: true });
  return held;
}

/** What an answer says: 200 it's there; 404, 410 or 422 it's gone; anything else proves nothing yet. */
const seen = (status: number, way: string, found: string[]): void => {
  if (status === 200) found.push(way);
  else if (![404, 410, 422].includes(status)) found.push(`${way}: ${String(status)}, so not known`);
};

/** The ways a signed-out visitor can still get at `sha` (or its secret's blob); empty when it's gone. */
async function ways(sha: string, blob: string, branch: string, secret: string): Promise<string[]> {
  const found: string[] = [];
  const v = join(work, "visitor");
  rmSync(v, { recursive: true, force: true });
  must(visitor("init", "-q", v));
  // Filtered, so githost builds just this commit's pack: a plain fetch with no haves gets every stored
  // pack, whatever it asks for, and takes as long as a clone. `carries` checks those.
  const f = spawnSync("git", ["-C", v, "fetch", "-q", "--filter=blob:none", url, sha], { timeout: FETCH_MS, stdio: "ignore", env: visitorEnv });
  if (f.status === 0) found.push("git fetch");
  else if (f.signal !== null) {
    stalled++;
    // A fetch that never ends proves nothing: it isn't "gone".
    found.push("git fetch: no answer, so not known");
  }
  seen((await get(`/api/v3/repos/${repo}/commits/${sha}`)).status, "API commit", found);
  seen((await get(`/api/v3/repos/${repo}/contents/secret.txt?ref=${sha}`)).status, "API file", found);
  seen((await get(`/api/v3/repos/${repo}/git/blobs/${blob}`)).status, "API blob", found);
  const page = await get(`/${repo}/commit/${sha}`);
  seen(page.status, page.text.includes(secret) ? "web page, with the text" : "web page", found);
  const list = await get(`/api/v3/repos/${repo}/archived-refs?ref=refs/heads/${branch}`);
  if (list.text.includes(sha)) found.push("the list of kept tips");
  return found;
}

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
// The credential file goes on Ctrl-C and SIGTERM too, which skip `finally`.
for (const sig of ["SIGINT", "SIGTERM"] as const)
  process.on(sig, () => {
    rmSync(cfg, { force: true });
    if (onTry) rmSync(readerCfg, { force: true });
    console.error(`stopped by ${sig}: delete the removed-* branches this run made, and their kept tips`);
    process.exit(130);
  });
let bad = 0;
try {
  writeFileSync(cfg, `[http "${base}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`${user}:${admin}`).toString("base64")}\n`, { mode: 0o600 });
  const auth = { authorization: `Bearer ${admin}` };
  if (onTry) {
    const login = `acceptance-agents/${/githost-try-(.+)\.env$/.exec(visitorFile)?.[1] ?? ""}`;
    writeFileSync(readerCfg, `[http "${base}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`${login}:${reader}`).toString("base64")}\n`, { mode: 0o600 });
    const seen = await get(`/api/v3/repos/${repo}`);
    if (seen.status !== 200) throw new Error(`the reader can't see ${repo} (${String(seen.status)}), so the check would prove nothing`);
  }
  /** Rewrites a fresh commit on its own branch away and returns the branch, its old SHA and its secret. */
  const rewritten = async (c: string, tag: string): Promise<{ branch: string; sha: string; blob: string; secret: string }> => {
    const secret = `made-up-secret-${tag}-${Date.now().toString(36)}`;
    const branch = `removed-${tag}-${Date.now().toString(36)}`;
    must(git(cfg, "init", "-q", "-b", "x", c));
    writeFileSync(join(c, "secret.txt"), `${secret}\n`);
    must(git(cfg, "-C", c, "add", "-A"));
    must(git(cfg, "-C", c, "commit", "-q", "-m", "holds a secret"));
    const sha = must(git(cfg, "-C", c, "rev-parse", "HEAD"));
    const blob = must(git(cfg, "-C", c, "rev-parse", "HEAD:secret.txt"));
    must(git(cfg, "-C", c, "push", "-q", url, `HEAD:refs/heads/${branch}`));
    return { branch, sha, blob, secret };
  };
  const forget = async (c: string, branch: string): Promise<void> => {
    writeFileSync(join(c, "secret.txt"), "gone\n");
    must(git(cfg, "-C", c, "commit", "-q", "-a", "--amend", "-m", "the secret is gone"));
    must(git(cfg, "-C", c, "push", "-q", "-f", url, `HEAD:refs/heads/${branch}`));
  };
  const keptName = async (branch: string, sha: string): Promise<string> => {
    const list = (await (await fetch(`${api}/api/v3/repos/${repo}/archived-refs?ref=refs/heads/${branch}`, { headers: auth })).json()) as { name: string; sha: string }[];
    const name = list.find((k) => k.sha === sha)?.name;
    if (name === undefined) throw new Error(`no kept tip at ${sha}`);
    return name;
  };
  for (const [i, { by, setup }] of rounds.entries()) {
    const round = `${String(i + 1)}-${by}${setup === "" ? "" : `-${setup}`}`;
    const c = join(work, round);
    const { branch, sha, blob, secret } = await rewritten(c, round);
    const scratch: string[] = [branch];
    try {
    if (setup === "merged") {
      const fill = `${branch}-fill`;
      scratch.push(fill);
      // On a history of their own, so nothing they push reaches the secret.
      must(git(cfg, "-C", c, "checkout", "-q", "--orphan", "fill"));
      must(git(cfg, "-C", c, "rm", "-q", "-r", "-f", "--cached", "."));
      rmSync(join(c, "secret.txt"));
      for (let n = 0; n < Number(process.env.MERGE_PUSHES ?? 9); n++) {
        writeFileSync(join(c, "fill.txt"), `${String(n)} ${Date.now().toString(36)}\n`);
        must(git(cfg, "-C", c, "add", "-A"));
        must(git(cfg, "-C", c, "commit", "-q", "-m", `fill ${String(n)}`));
        must(git(cfg, "-C", c, "push", "-q", "-f", url, `HEAD:refs/heads/${fill}`));
      }
      must(git(cfg, "-C", c, "checkout", "-q", "-f", "x"));
      console.log(`${round}: ${process.env.MERGE_PUSHES ?? "9"} pushes after it; waiting ${process.env.MERGE_WAIT ?? "120"} s for a repack to merge its pack`);
      await new Promise((w) => setTimeout(w, Number(process.env.MERGE_WAIT ?? 120) * 1000));
    }
    await forget(c, branch);
    const before = await ways(sha, blob, branch, secret);
    console.log(`${round}: rewritten away; a visitor still has: ${before.join(", ") || "nothing"}`);
    if (before.length === 0) throw new Error("a visitor couldn't read it even before the removal, so the check would prove nothing");
    if (i === 0) console.log(`${round}: a plain clone, before: ${carries(sha) ? "holds it" : "doesn't hold it"}`);
    const name = await keptName(branch, sha);
    if (setup === "waiting") {
      const d = join(work, `${round}-decoy`);
      const decoy = await rewritten(d, `${round}-decoy`);
      scratch.push(decoy.branch);
      await forget(d, decoy.branch);
      const dr = await fetch(`${api}/api/v3/repos/${repo}/archived-refs?archive=${encodeURIComponent(await keptName(decoy.branch, decoy.sha))}`, { method: "DELETE", headers: auth });
      console.log(`${round}: a decoy's kept tip removed first: ${String(dr.status)}`);
    }
    const r =
      by === "site"
        ? await fetch(`${api}/api/admin/repos/${encodeURIComponent(repo)}/kept/expire`, { method: "POST", headers: { ...auth, "content-type": "application/json" }, body: "{}" })
        : await fetch(`${api}/api/v3/repos/${repo}/archived-refs?${by === "all" ? "all=1" : `archive=${encodeURIComponent(name)}`}`, { method: "DELETE", headers: auth });
    console.log(`${round}: removed: ${String(r.status)} ${(await r.text()).slice(0, 200)}`);
    const t0 = Date.now();
    let last = "";
    let left: string[] = [];
    let at = t0;
    /** Gone means two polls in a row find nothing, so one bad poll can't pass a round. */
    let clean = 0;
    do {
      at = Date.now();
      left = await ways(sha, blob, branch, secret);
      clean = left.length === 0 ? clean + 1 : 0;
      const now = left.join(", ") || "nothing";
      if (now !== last) console.log(`${round}: ${((at - t0) / 1000).toFixed(0)} s after, a visitor has: ${now}`);
      last = now;
      if (clean < 2) await new Promise((w) => setTimeout(w, 5_000));
    } while (clean < 2 && Date.now() - t0 < Number(minutesArg ?? 5) * 60_000);
    if (clean < 2) {
      bad++;
      console.log(`FAIL ${round}: still readable after ${((Date.now() - t0) / 1000).toFixed(0)} s: ${left.join(", ")}`);
    } else console.log(`ok   ${round}: gone, after ${((at - t0) / 1000).toFixed(0)} s`);
    if (stalled > 0) console.log(`     ${String(stalled)} fetches of it never ended, and were stopped after ${String(FETCH_MS / 1000)} s`);
    stalled = 0;
    if (i === 0 && left.length === 0) {
      const held = carries(sha);
      if (held) bad++;
      console.log(`${held ? "FAIL" : "ok  "} ${round}: a plain clone, after: ${held ? "still holds it" : "doesn't hold it"}`);
    }
    const main = join(work, "main");
    rmSync(main, { recursive: true, force: true });
    must(visitor("clone", "-q", "--bare", "--filter=blob:none", url, main));
    console.log(`     a clone still works: ${must(visitor("-C", main, "rev-list", "--count", "HEAD"))} commits`);
    } finally {
      for (const b of scratch) if (git(cfg, "-C", c, "push", "-q", url, `:refs/heads/${b}`).code !== 0) console.log(`     ${b} is still there: delete it`);
    }
    if (!local) continue;
    const state = await fetch(`${api}/api/admin/repos/${encodeURIComponent(repo)}/reclaim`, { headers: { authorization: `Bearer ${admin}` } });
    console.log(`     reclaim: ${String(state.status)} ${(await state.text()).slice(0, 500)}`);
  }
} finally {
  rmSync(cfg, { force: true });
  if (onTry) rmSync(readerCfg, { force: true });
}
process.exit(bad === 0 ? 0 : 1);
