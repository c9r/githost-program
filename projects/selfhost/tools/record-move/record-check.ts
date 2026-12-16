#!/usr/bin/env node
// record-check.ts AGENT_DIR WORK_DIR [--push] [--shallow] [--from=DIR]
//
// The move's check, as one enrolled agent, from what record-enroll.ts wrote in its folder
// (AGENT_DIR/.githost, or the folder --from names, such as .githost-trial: githost.env, gitconfig,
// token) and nothing else:
//   1. a fresh clone of the record (GITHOST_URL/<RECORD_REPO>.git, default githost/program), its
//      credential through the folder's gitconfig (an include, never argv or the environment), and
//      `git fsck --full --strict`; with --shallow, without old file contents, for a busy machine (not --depth 1: githost
//      refuses a push from a truly shallow clone);
//   2. with --push: a commit on a branch of its own, record-check/<time>, pushed, fetched back
//      fresh into a second clone and compared, then the branch deleted;
//   3. MCP as the plugin and the agent make it, at GITHOST_MCP_URL: whoami (must name the agent),
//      the plugin's take_delivery with no wait, and `record` on the record.
// Prints one line per step and the time it took; exits 1 on the first failure. WORK_DIR is
// emptied first and left for a look (it holds no credential). Node built-ins only.
// sh-sysdog, 2026-12-15.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { mcpCall } from "./mcp.ts";

const [agentArg, workArg, ...flags] = process.argv.slice(2);
if (agentArg === undefined || workArg === undefined) {
  console.error("usage: node record-check.ts AGENT_DIR WORK_DIR [--push] [--shallow] [--from=DIR]");
  process.exit(2);
}
const dir = join(resolve(agentArg), flags.find((f) => f.startsWith("--from="))?.slice("--from=".length) ?? ".githost");
const work = resolve(workArg);
const env: Record<string, string> = {};
for (const l of readFileSync(join(dir, "githost.env"), "utf8").split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l);
  if (m?.[1] !== undefined) env[m[1]] = m[2] ?? "";
}
const { GITHOST_URL: host, GITHOST_MCP_URL: mcp, GITHOST_LOGIN: login } = env;
if (host === undefined || mcp === undefined || login === undefined) throw new Error(`${dir}/githost.env lacks GITHOST_URL, GITHOST_MCP_URL or GITHOST_LOGIN`);
const record = process.env.RECORD_REPO ?? "githost/program";
const url = `${host}/${record}.git`;
const token = readFileSync(join(dir, "token"), "utf8").trim();

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
// git as the agent: the folder's gitconfig by an include in the command's own config file, so no
// credential is in argv or the environment. Everything else the caller's git has is kept.
const cfg = join(work, "gitconfig");
execFileSync("git", ["config", "--file", cfg, "include.path", join(dir, "gitconfig")]);
const gitEnv = { ...process.env, GIT_CONFIG_GLOBAL: cfg, GIT_TERMINAL_PROMPT: "0" };
const git = (...a: string[]): string => execFileSync("git", a, { encoding: "utf8", env: gitEnv, maxBuffer: 1 << 28 }).trim();

let failed = false;
async function step(what: string, f: () => Promise<string> | string): Promise<void> {
  if (failed) return;
  const t0 = Date.now();
  try {
    const said = await f();
    console.log(`ok   ${what} (${((Date.now() - t0) / 1000).toFixed(1)} s)${said !== "" ? `: ${said}` : ""}`);
  } catch (e) {
    failed = true;
    console.log(`FAIL ${what} (${((Date.now() - t0) / 1000).toFixed(1)} s): ${e instanceof Error ? e.message : String(e)}`);
  }
}

const depth = flags.includes("--shallow") ? ["--filter=blob:none"] : [];
const a = join(work, "a");
const b = join(work, "b");
await step(`clone ${url} as ${login}`, () => {
  git("clone", "-q", ...depth, url, a);
  return `main ${git("-C", a, "rev-parse", "--short", "HEAD")}, ${git("-C", a, "rev-list", "--count", "HEAD")} commits`;
});
await step("fsck --full --strict", () => {
  git("-C", a, "fsck", "--full", "--strict", "--no-progress");
  return "";
});
if (flags.includes("--push")) {
  const branch = `record-check/${new Date().toISOString().replace(/[:.]/g, "-")}`;
  let sha = "";
  await step(`push ${branch}`, () => {
    git("-C", a, "switch", "-q", "-c", branch);
    git("-C", a, "-c", `user.name=${login}`, "-c", "user.email=record-check@noreply.invalid", "commit", "-q", "--allow-empty", "-m", `record-check: ${login} pushes`);
    sha = git("-C", a, "rev-parse", "HEAD");
    git("-C", a, "push", "-q", "origin", `HEAD:refs/heads/${branch}`);
    return sha.slice(0, 9);
  });
  // Into an empty repository: with nothing to compare, git takes the whole history behind the commit, so
  // this times a full clone (172.8 s for the record on githost.ai, 2026-12-15), not one commit's fetch.
  await step("fetch it into an empty repository (the whole history)", () => {
    git("init", "-q", b);
    git("-C", b, "fetch", "-q", ...depth, url, `refs/heads/${branch}:refs/heads/${branch}`);
    const got = git("-C", b, "rev-parse", `refs/heads/${branch}`);
    if (got !== sha) throw new Error(`fetched ${got}, pushed ${sha}`);
    return `same commit, ${git("-C", b, "count-objects", "-vH").split("\n").find((l) => l.startsWith("size-pack"))?.replace("size-pack: ", "") ?? "?"} fetched`;
  });
  await step(`delete ${branch}`, () => {
    git("-C", a, "push", "-q", "origin", `:refs/heads/${branch}`);
    return "";
  });
}
await step(`MCP whoami at ${mcp}`, async () => {
  const r = await mcpCall(mcp, token, "whoami");
  const who = (r.value as { login?: string } | undefined)?.login;
  if (r.isError || who !== login) throw new Error(`answered ${JSON.stringify(r.value).slice(0, 200)}`);
  return who;
});
await step("MCP take_delivery (the plugin's call), no wait", async () => {
  const r = await mcpCall(mcp, token, "take_delivery", { wait: 0 });
  if (r.isError) throw new Error(JSON.stringify(r.value).slice(0, 200));
  return "";
});
await step(`MCP record ${record}`, async () => {
  const r = await mcpCall(mcp, token, "record", { repo: record });
  if (r.isError) throw new Error(JSON.stringify(r.value).slice(0, 200));
  return `${JSON.stringify(r.value).length} bytes`;
});
process.exit(failed ? 1 : 0);
