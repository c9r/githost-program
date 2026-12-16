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
if (!local && base !== "https://githost.ai") throw new Error(`refusing ${base}: githost.ai or an instance on this machine`);
const rounds = (waysArg ?? "one,one").split(",");
if (!local && rounds.some((w) => w !== "one")) throw new Error("on githost.ai, only `one`: the others take every kept tip");
const api = local ? base : base.replace("://", "://api.");
const work = resolve(workArg);
const secrets =
  process.env.GITHOST_SECRETS_DIR ??
  (!local && existsSync(join(homedir(), ".config/githost/githost.ai/githost.ai-mirror.env")) ? join(homedir(), ".config/githost/githost.ai") : join(homedir(), ".config/githost/secrets"));
const [file, key] = local ? ["githost.ai-owner.env", "OWNER_TOKEN="] : ["githost.ai-mirror.env", "GITHOST_MIRROR_TOKEN="];
const admin = readFileSync(join(secrets, file), "utf8").split("\n").find((l) => l.startsWith(key))?.slice(key.length).trim() ?? "";
if (admin === "") throw new Error(`no ${key.slice(0, -1)} in ${file}`);
// Its git credential, in the secrets folder and gone at the end: never argv or the environment.
const cfg = join(secrets, "record-removed.gitconfig");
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
const must = (r: { code: number; out: string }): string => {
  if (r.code !== 0) throw new Error(r.out);
  return r.out;
};
const get = async (path: string): Promise<{ status: number; text: string }> => {
  const r = await fetch(`${path.startsWith("/api/") ? api : base}${path}`, { redirect: "manual" });
  return { status: r.status, text: await r.text() };
};

let stalled = 0;

/** Whether a plain signed-out clone, which gets the stored packs whole, holds `sha` among them. */
function carries(sha: string): boolean {
  const c = join(work, "whole");
  rmSync(c, { recursive: true, force: true });
  must(git("/dev/null", "clone", "-q", "--bare", url, c));
  const held = git("/dev/null", "-C", c, "cat-file", "-e", sha).code === 0;
  rmSync(c, { recursive: true, force: true });
  return held;
}

/** The ways a signed-out visitor can still get at `sha`; empty when it's gone. */
async function ways(sha: string, secret: string): Promise<string[]> {
  const found: string[] = [];
  const v = join(work, "visitor");
  rmSync(v, { recursive: true, force: true });
  must(git("/dev/null", "init", "-q", v));
  // Filtered, so githost builds just this commit's pack: a plain fetch with no haves gets every stored
  // pack, whatever it asks for, and takes as long as a clone. `carries` checks those.
  const f = spawnSync("git", ["-C", v, "fetch", "-q", "--filter=blob:none", url, sha], { timeout: FETCH_MS, stdio: "ignore", env: { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_TERMINAL_PROMPT: "0" } });
  if (f.status === 0) found.push("git fetch");
  else if (f.signal !== null) stalled++;
  if ((await get(`/api/v3/repos/${repo}/commits/${sha}`)).status === 200) found.push("API commit");
  const file = await get(`/api/v3/repos/${repo}/contents/secret.txt?ref=${sha}`);
  if (file.status === 200) found.push("API file");
  const page = await get(`/${repo}/commit/${sha}`);
  if (page.status === 200) found.push(page.text.includes(secret) ? "web page, with the text" : "web page");
  const list = await get(`/api/v3/repos/${repo}/archived-refs?per_page=100`);
  if (list.text.includes(sha)) found.push("the list of kept tips");
  return found;
}

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
let bad = 0;
try {
  writeFileSync(cfg, `[http "${base}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`x:${admin}`).toString("base64")}\n`, { mode: 0o600 });
  for (const [i, by] of rounds.entries()) {
    const round = `${String(i + 1)}-${by}`;
    const secret = `made-up-secret-${round}-${Date.now().toString(36)}`;
    const branch = `removed-${round}-${Date.now().toString(36)}`;
    const c = join(work, round);
    must(git(cfg, "init", "-q", "-b", "x", c));
    writeFileSync(join(c, "secret.txt"), `${secret}\n`);
    must(git(cfg, "-C", c, "add", "-A"));
    must(git(cfg, "-C", c, "commit", "-q", "-m", "holds a secret"));
    const sha = must(git(cfg, "-C", c, "rev-parse", "HEAD"));
    must(git(cfg, "-C", c, "push", "-q", url, `HEAD:refs/heads/${branch}`));
    writeFileSync(join(c, "secret.txt"), "gone\n");
    must(git(cfg, "-C", c, "commit", "-q", "-a", "--amend", "-m", "the secret is gone"));
    must(git(cfg, "-C", c, "push", "-q", "-f", url, `HEAD:refs/heads/${branch}`));
    console.log(`${round}: rewritten away; a visitor still has: ${(await ways(sha, secret)).join(", ") || "nothing"}`);
    if (i === 0) console.log(`${round}: a plain clone, before: ${carries(sha) ? "holds it" : "doesn't hold it"}`);
    const auth = { authorization: `Bearer ${admin}` };
    const list = (await (await fetch(`${api}/api/v3/repos/${repo}/archived-refs?ref=refs/heads/${branch}`, { headers: auth })).json()) as { name: string; sha: string }[];
    const name = list.find((k) => k.sha === sha)?.name;
    if (name === undefined) throw new Error(`no kept tip at ${sha}`);
    const r =
      by === "site"
        ? await fetch(`${api}/api/admin/repos/${encodeURIComponent(repo)}/kept/expire`, { method: "POST", headers: { ...auth, "content-type": "application/json" }, body: "{}" })
        : await fetch(`${api}/api/v3/repos/${repo}/archived-refs?${by === "all" ? "all=1" : `archive=${encodeURIComponent(name)}`}`, { method: "DELETE", headers: auth });
    console.log(`${round}: removed: ${String(r.status)} ${(await r.text()).slice(0, 200)}`);
    const t0 = Date.now();
    let last = "";
    let left: string[] = [];
    let at = t0;
    do {
      at = Date.now();
      left = await ways(sha, secret);
      const now = left.join(", ") || "nothing";
      if (now !== last) console.log(`${round}: ${((at - t0) / 1000).toFixed(0)} s after, a visitor has: ${now}`);
      last = now;
      if (left.length > 0) await new Promise((w) => setTimeout(w, 5_000));
    } while (left.length > 0 && Date.now() - t0 < Number(minutesArg ?? 5) * 60_000);
    if (left.length > 0) {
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
    must(git("/dev/null", "clone", "-q", "--bare", "--filter=blob:none", url, main));
    console.log(`     a clone still works: ${must(git("/dev/null", "-C", main, "rev-list", "--count", "HEAD"))} commits`);
    if (git(cfg, "-C", c, "push", "-q", url, `:refs/heads/${branch}`).code !== 0) console.log(`     ${branch} is still there: delete it`);
    if (!local) continue;
    const state = await fetch(`${api}/api/admin/repos/${encodeURIComponent(repo)}/reclaim`, { headers: { authorization: `Bearer ${admin}` } });
    console.log(`     reclaim: ${String(state.status)} ${(await state.text()).slice(0, 500)}`);
  }
} finally {
  rmSync(cfg, { force: true });
}
process.exit(bad === 0 ? 0 : 1);
