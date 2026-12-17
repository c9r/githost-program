#!/usr/bin/env node
// record-grant.ts BASE_URL AGENTS_DIR AGENT WORK
//
// An enrolled agent whose grant changes while it works (selfhost-lead): after each change its next
// push, API call and MCP call have to go on working with the same token, and what the change took
// away has to be refused, as a refusal (403) and never as a bad credential (401). git goes through
// the gitconfig record-enroll.ts wrote, one clone throughout. The grant is the owner's to change
// (OWNER_TOKEN); it's put back at the end. Against a local rehearsal only.
// Node built-ins only. sh-sysdog, 2026-12-15.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { errorMessage } from "../dogfood-lib.ts";
import { mcpCall } from "./mcp.ts";

const [baseArg, agentsDir, agent, workArg] = process.argv.slice(2);
if (baseArg === undefined || agentsDir === undefined || agent === undefined || workArg === undefined) {
  console.error("usage: node record-grant.ts BASE_URL AGENTS_DIR AGENT WORK");
  process.exit(2);
}
const base = baseArg.replace(/\/+$/, "");
if (!["127.0.0.1", "localhost"].includes(new URL(base).hostname)) throw new Error(`refusing ${base}: a local rehearsal only`);
const work = resolve(workArg);
const secrets = process.env.GITHOST_SECRETS_DIR ?? join(homedir(), ".config/githost/secrets");
const owner = readFileSync(join(secrets, "githost.ai-owner.env"), "utf8").split("\n").find((l) => l.startsWith("OWNER_TOKEN="))?.slice("OWNER_TOKEN=".length).trim() ?? "";
const folder = resolve(agentsDir, agent, ".githost");
const mine = readFileSync(join(folder, "token"), "utf8").trim();
const login = `githost/${agent}`;
const record = "githost/program";
const branch = `grant-${Date.now().toString(36)}`;

async function rest(token: string, method: string, path: string, body?: unknown): Promise<{ status: number; text: string }> {
  const r = await fetch(`${base}/api/v3${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "content-type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: r.status, text: await r.text() };
}
let bad = 0;
const line = (ok: boolean, what: string, said: string): void => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}: ${said.replace(/\s+/g, " ").slice(0, 200)}`);
};

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const cfg = join(work, "gitconfig");
const clone = join(work, "clone");
const env = { ...process.env, GIT_CONFIG_GLOBAL: cfg, GIT_TERMINAL_PROMPT: "0", GIT_AUTHOR_NAME: agent, GIT_AUTHOR_EMAIL: "grant@test.invalid", GIT_COMMITTER_NAME: agent, GIT_COMMITTER_EMAIL: "grant@test.invalid" };
const git = (...a: string[]): { code: number; out: string } => {
  const r = spawnSync("git", a, { encoding: "utf8", env });
  return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}`.trim() };
};
const push = (): { code: number; out: string } => {
  git("-C", clone, "commit", "-q", "--allow-empty", "-m", "record-grant: a push");
  return git("-C", clone, "push", "-q", "origin", `HEAD:refs/heads/${branch}`);
};
/** Each way in, right after a change: whether contents and issues may be written now. */
async function tryAll(when: string, may: { contents: boolean; issues: boolean }): Promise<void> {
  // The push first: it has to meet the change before any other request does.
  const p = push();
  line(may.contents ? p.code === 0 : p.code !== 0 && p.out.includes("403") && !p.out.includes("401"), `${when}: git push ${may.contents ? "works" : "is refused"}`, p.code === 0 ? "pushed" : p.out);
  const f = git("-C", clone, "fetch", "-q", "origin", "main");
  line(f.code === 0, `${when}: git fetch works`, f.code === 0 ? "fetched" : f.out);
  const read = await rest(mine, "GET", `/repos/${record}`);
  line(read.status === 200, `${when}: an API read works`, String(read.status));
  const want = (allowed: boolean): number => (allowed ? 201 : 403);
  const issue = await rest(mine, "POST", `/repos/${record}/issues`, { title: `record-grant: ${when}` });
  line(issue.status === want(may.issues), `${when}: an API issue ${may.issues ? "works" : "is refused"}`, `${String(issue.status)} ${issue.status >= 400 ? issue.text : ""}`);
  const file = await rest(mine, "PUT", `/repos/${record}/contents/projects/selfhost/${branch}-${when.replace(/\W+/g, "-")}`, { message: "record-grant", content: "eAo=", branch: `${branch}-api` });
  line(file.status === want(may.contents), `${when}: an API commit ${may.contents ? "works" : "is refused"}`, `${String(file.status)} ${file.status >= 400 ? file.text : ""}`);
  const who = await mcpCall(`${base}/mcp`, mine, "whoami", {});
  line(!who.isError, `${when}: an MCP read works`, who.isError ? JSON.stringify(who.value) : login);
  const open = await mcpCall(`${base}/mcp`, mine, "open_issue", { repo: record, title: `record-grant over MCP: ${when}` });
  line(open.isError !== may.issues, `${when}: an MCP issue ${may.issues ? "works" : "is refused"}`, open.isError ? JSON.stringify(open.value) : "opened");
}
interface View {
  version: number;
  grant: { permissions: Record<string, string> } & Record<string, unknown>;
}
const view = async (): Promise<View> => JSON.parse((await rest(owner, "GET", `/agents/${login}/grant`)).text) as View;
async function change(permissions: Record<string, string>): Promise<void> {
  const { version, grant } = await view();
  const r = await rest(owner, "PUT", `/agents/${login}/grant`, { version, grant: { ...grant, permissions } });
  if (r.status !== 200) throw new Error(`changing the grant: ${String(r.status)} ${r.text.slice(0, 200)}`);
}

const whole = (await view()).grant;
try {
  git("config", "--file", cfg, "include.path", join(folder, "gitconfig"));
  const c = git("clone", "-q", "--filter=blob:none", `${base}/${record}.git`, clone);
  if (c.code !== 0) throw new Error(`clone: ${c.out}`);
  const b = await mcpCall(`${base}/mcp`, owner, "commit_files", { repo: record, branch: `${branch}-api`, from: "main", message: "a branch for record-grant.ts", edits: [{ path: `projects/selfhost/${branch}`, content: "x\n" }] });
  if (b.isError) throw new Error(`making ${branch}-api: ${JSON.stringify(b.value).slice(0, 200)}`);
  await tryAll("before any change", { contents: true, issues: true });
  await change({ ...whole.permissions, issues: "read" });
  await tryAll("issues taken away", { contents: true, issues: false });
  await change({ ...whole.permissions, contents: "read" });
  await tryAll("contents taken away", { contents: false, issues: true });
  await change(whole.permissions);
  await tryAll("all given back", { contents: true, issues: true });
} catch (e) {
  line(false, "stopped", errorMessage(e));
} finally {
  await change(whole.permissions);
  line(JSON.stringify((await view()).grant) === JSON.stringify(whole), `${login}'s grant is back as it was`, "");
  git("-C", clone, "push", "-q", "origin", `:refs/heads/${branch}`);
  await rest(owner, "DELETE", `/repos/${record}/git/refs/heads/${branch}`);
  await rest(owner, "DELETE", `/repos/${record}/git/refs/heads/${branch}-api`);
}
console.log(bad === 0 ? "every change held at once, and the token went on working" : `${String(bad)} FAILED`);
process.exit(bad === 0 ? 0 : 1);
