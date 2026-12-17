#!/usr/bin/env node
// record-loop.ts AGENT_DIR COPY.git WORK [MINUTES]
//
// Whether the loop that follows githost.ai keeps what's rewritten or deleted there. As one enrolled
// agent (AGENT_DIR/.githost's gitconfig and githost.env), on the record (RECORD_REPO, default
// githost/program): pushes a scratch branch and waits for the loop to bring it to COPY.git (the
// platform's repos/program.git), rewrites it and waits, deletes it and waits. Waiting for each state
// to arrive, rather than for a time, means the loop has seen every one. Then both old tips have to be
// in COPY.git under refs/archive/heads/<branch>/, with their commits readable, and no other branch or
// tag of COPY.git may have moved. MINUTES (default 5) is how long each step may take. COPY.git is
// only read. Run it while no agent works: another's push would show as a ref that moved.
// Exits 1 on the first failure. Node built-ins only. sh-sysdog, 2026-12-15.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { errorMessage } from "../dogfood-lib.ts";

const [agentArg, copyArg, workArg, minutesArg] = process.argv.slice(2);
if (agentArg === undefined || copyArg === undefined || workArg === undefined) {
  console.error("usage: node record-loop.ts AGENT_DIR COPY.git WORK [MINUTES]");
  process.exit(2);
}
const dir = join(resolve(agentArg), ".githost");
const copy = resolve(copyArg);
const work = resolve(workArg);
const patience = Number(minutesArg ?? 5) * 60_000;
const host = /^GITHOST_URL=(.*)$/m.exec(readFileSync(join(dir, "githost.env"), "utf8"))?.[1];
if (host === undefined) throw new Error(`${dir}/githost.env lacks GITHOST_URL`);
const url = `${host}/${process.env.RECORD_REPO ?? "githost/program"}.git`;
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const cfg = join(work, "gitconfig");
execFileSync("git", ["config", "--file", cfg, "include.path", join(dir, "gitconfig")]);
const who = { GIT_AUTHOR_NAME: "record-loop", GIT_AUTHOR_EMAIL: "record-loop@noreply.invalid", GIT_COMMITTER_NAME: "record-loop", GIT_COMMITTER_EMAIL: "record-loop@noreply.invalid" };
const git = (...a: string[]): string => execFileSync("git", a, { encoding: "utf8", env: { ...process.env, ...who, GIT_CONFIG_GLOBAL: cfg, GIT_TERMINAL_PROMPT: "0" }, maxBuffer: 1 << 28 }).trim();
const refs = (...patterns: string[]): Map<string, string> =>
  new Map(git("-C", copy, "for-each-ref", "--format=%(refname) %(objectname)", ...patterns).split("\n").filter((l) => l !== "").map((l) => l.split(" ") as [string, string]));

const branch = `record-loop/${new Date().toISOString().replace(/[:.]/g, "-")}`;
const ref = `refs/heads/${branch}`;
/** Waits until COPY.git has `ref` at `want` (undefined: not at all). */
async function arrives(what: string, want: string | undefined): Promise<void> {
  const t0 = Date.now();
  while (refs(ref).get(ref) !== want) {
    if (Date.now() - t0 > patience) throw new Error(`${what}: not in ${copy} after ${String(patience / 60_000)} minutes; is the loop running, or holding?`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  console.log(`ok   ${what}: there after ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
const before = refs("refs/heads", "refs/tags");
const clone = join(work, "scratch");
let pushed = false;
try {
  git("init", "-q", "-b", "scratch", clone);
  const commit = (message: string): string => {
    git("-C", clone, "commit", "-q", "--allow-empty", "--amend", "-m", message);
    return git("-C", clone, "rev-parse", "HEAD");
  };
  git("-C", clone, "commit", "-q", "--allow-empty", "-m", "record-loop");
  const first = commit(`record-loop: the first tip of ${branch}`);
  git("-C", clone, "push", "-q", url, `HEAD:${ref}`);
  pushed = true;
  await arrives(`the branch at ${first.slice(0, 9)}`, first);
  const second = commit(`record-loop: the tip ${branch} was rewritten to`);
  git("-C", clone, "push", "-q", "--force", url, `HEAD:${ref}`);
  await arrives(`rewritten to ${second.slice(0, 9)}`, second);
  git("-C", clone, "push", "-q", url, `:${ref}`);
  pushed = false;
  await arrives("deleted", undefined);
  const kept = refs(`refs/archive/heads/${branch}`);
  for (const [what, sha] of [["the rewritten tip", first], ["the deleted tip", second]] as const) {
    const name = [...kept].find(([, at]) => at === sha)?.[0];
    if (name === undefined) throw new Error(`${what}, ${sha}, isn't under refs/archive/heads/${branch} in ${copy}`);
    git("-C", copy, "cat-file", "commit", sha);
    console.log(`ok   ${what} is kept: ${name}`);
  }
  const after = refs("refs/heads", "refs/tags");
  const moved = [...new Set([...before.keys(), ...after.keys()])].filter((r) => before.get(r) !== after.get(r));
  if (moved.length > 0) throw new Error(`other refs moved meanwhile: ${moved.slice(0, 10).join(", ")}`);
  console.log(`ok   no other branch or tag moved (${String(after.size)})`);
} catch (e) {
  console.log(`FAIL ${errorMessage(e)}`);
  if (pushed) console.log(`     ${branch} may still be on ${host}: delete it there`);
  process.exit(1);
}
