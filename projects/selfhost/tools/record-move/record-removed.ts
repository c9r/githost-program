#!/usr/bin/env node
// record-removed.ts BASE_URL OWNER/REPO WORK [MINUTES]
//
// Whether something rewritten out of a public repository is really gone once its kept tip is expired
// (selfhost-lead: the record isn't seeded on githost.ai until this has been seen to work). Twice in a
// row, since storage cleanup runs at most once a day: pushes a commit holding a made-up secret,
// rewrites it away, shows what a signed-out visitor can still read, expires the kept tips as a site
// administrator (OWNER_TOKEN, POST /api/admin/repos/:repo/kept/expire), then tries every way a
// visitor has, every 15 s for MINUTES (default 5). Ways in: git by SHA, the API's commit and file,
// the web page, and the list of kept tips. Against a local rehearsal only.
// Node built-ins only. sh-sysdog, 2026-12-15.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const [baseArg, repo, workArg, minutesArg] = process.argv.slice(2);
if (baseArg === undefined || repo === undefined || workArg === undefined) {
  console.error("usage: node record-removed.ts BASE_URL OWNER/REPO WORK [MINUTES]");
  process.exit(2);
}
const base = baseArg.replace(/\/+$/, "");
if (!["127.0.0.1", "localhost"].includes(new URL(base).hostname)) throw new Error(`refusing ${base}: a local rehearsal only`);
const work = resolve(workArg);
const secrets = process.env.GITHOST_SECRETS_DIR ?? join(homedir(), ".config/githost/secrets");
const owner = readFileSync(join(secrets, "githost.ai-owner.env"), "utf8").split("\n").find((l) => l.startsWith("OWNER_TOKEN="))?.slice("OWNER_TOKEN=".length).trim() ?? "";
// The owner's git credential, in the secrets folder and gone at the end: never argv or the environment.
const cfg = join(secrets, "record-removed.gitconfig");
const url = `${base}/${repo}.git`;
const git = (config: string, ...a: string[]): { code: number; out: string } => {
  const r = spawnSync("git", a, {
    encoding: "utf8",
    env: { ...process.env, GIT_CONFIG_GLOBAL: config, GIT_TERMINAL_PROMPT: "0", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@test.invalid", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@test.invalid" },
  });
  return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}`.trim() };
};
const must = (r: { code: number; out: string }): string => {
  if (r.code !== 0) throw new Error(r.out);
  return r.out;
};
const get = async (path: string): Promise<{ status: number; text: string }> => {
  const r = await fetch(`${base}${path}`, { redirect: "manual" });
  return { status: r.status, text: await r.text() };
};

/** The ways a signed-out visitor can still get at `sha`; empty when it's gone. */
async function ways(sha: string, secret: string): Promise<string[]> {
  const found: string[] = [];
  const v = join(work, "visitor");
  rmSync(v, { recursive: true, force: true });
  must(git("/dev/null", "init", "-q", v));
  if (git("/dev/null", "-C", v, "fetch", "-q", url, sha).code === 0) found.push("git fetch");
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
  writeFileSync(cfg, `[http "${base}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`x:${owner}`).toString("base64")}\n`, { mode: 0o600 });
  for (const round of ["first", "second"]) {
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
    const r = await fetch(`${base}/api/admin/repos/${encodeURIComponent(repo)}/kept/expire`, { method: "POST", headers: { authorization: `Bearer ${owner}`, "content-type": "application/json" }, body: "{}" });
    console.log(`${round}: expired by a site administrator: ${String(r.status)} ${(await r.text()).slice(0, 200)}`);
    const t0 = Date.now();
    let last = "";
    let left: string[] = [];
    do {
      left = await ways(sha, secret);
      const now = left.join(", ") || "nothing";
      if (now !== last) console.log(`${round}: ${((Date.now() - t0) / 1000).toFixed(0)} s after, a visitor has: ${now}`);
      last = now;
      if (left.length > 0) await new Promise((w) => setTimeout(w, 15_000));
    } while (left.length > 0 && Date.now() - t0 < Number(minutesArg ?? 5) * 60_000);
    if (left.length > 0) {
      bad++;
      console.log(`FAIL ${round}: still readable after ${((Date.now() - t0) / 1000).toFixed(0)} s: ${left.join(", ")}`);
    } else console.log(`ok   ${round}: gone`);
    const state = await fetch(`${base}/api/admin/repos/${encodeURIComponent(repo)}/reclaim`, { headers: { authorization: `Bearer ${owner}` } });
    console.log(`     reclaim: ${String(state.status)} ${(await state.text()).slice(0, 500)}`);
  }
} finally {
  rmSync(cfg, { force: true });
}
process.exit(bad === 0 ? 0 : 1);
