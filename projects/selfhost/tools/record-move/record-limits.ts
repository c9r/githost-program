#!/usr/bin/env node
// record-limits.ts BASE_URL AGENTS_DIR AGENT WORK
//
// What an enrolled agent and the enrollment token must NOT be able to do (selfhost-lead): a single
// failure here stops the move. Against a local rehearsal only (it refuses any other address, since
// each attempt would do harm if it got through). It makes a private repository of the owner's with
// OWNER_TOKEN, then tries each act as AGENT with its own token, over git, REST and MCP, and as the
// enrollment token (ENROLL_TOKEN), and deletes the repository. It also reads AGENT's grant back.
// Reads of public githost/githost have to answer as an anonymous visitor's do. Run it before
// anything that revokes the enrollment token. Node built-ins only. sh-sysdog, 2026-12-15.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { errorMessage } from "../dogfood-lib.ts";
import { mcpCall } from "./mcp.ts";

const [baseArg, agentsDir, agent, workArg] = process.argv.slice(2);
if (baseArg === undefined || agentsDir === undefined || agent === undefined || workArg === undefined) {
  console.error("usage: node record-limits.ts BASE_URL AGENTS_DIR AGENT WORK");
  process.exit(2);
}
const base = baseArg.replace(/\/+$/, "");
if (!["127.0.0.1", "localhost"].includes(new URL(base).hostname)) throw new Error(`refusing ${base}: a local rehearsal only`);
const work = resolve(workArg);
const secrets = process.env.GITHOST_SECRETS_DIR ?? join(homedir(), ".config/githost/secrets");
const value = (file: string, key: string): string => {
  const v = readFileSync(join(secrets, file), "utf8").split("\n").find((l) => l.startsWith(`${key}=`))?.slice(key.length + 1).trim();
  if (v === undefined || v === "") throw new Error(`no ${key} in ${file}`);
  return v;
};
const owner = value("githost.ai-owner.env", "OWNER_TOKEN");
const enroll = value("githost.ai-enroll.env", "ENROLL_TOKEN");
const folder = join(agentsDir, agent, ".githost");
const mine = readFileSync(join(folder, "token"), "utf8").trim();
const login = `githost/${agent}`;

async function rest(token: string | null, method: string, path: string, body?: unknown): Promise<{ status: number; text: string }> {
  const r = await fetch(`${base}/api/v3${path}`, {
    method,
    headers: { ...(token === null ? {} : { authorization: `Bearer ${token}` }), ...(body === undefined ? {} : { "content-type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: r.status, text: await r.text() };
}
let bad = 0;
const line = (ok: boolean, what: string, said: string): void => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}: ${said.replace(/\s+/g, " ").slice(0, 170)}`);
};
/** The act has to be refused: with one of `want`, or with any 4xx but a 400 or 422 (which may only mean a bad request). */
async function refused(who: string, token: string, method: string, path: string, body?: unknown, want: readonly number[] = [401, 403, 404]): Promise<void> {
  const r = await rest(token, method, path, body);
  // A success may answer a token: never print its body.
  line(want.includes(r.status), `${who}: ${method} ${path}`, `${String(r.status)} ${r.status >= 400 ? r.text : "ALLOWED"}`);
}

const me = JSON.parse((await rest(owner, "GET", "/user")).text) as { login: string };
const secretName = `limits-${Date.now().toString(36)}`;
const made = await rest(owner, "POST", "/user/repos", { name: secretName, private: true, auto_init: true });
if (made.status !== 201) throw new Error(`making a private repository: ${String(made.status)} ${made.text.slice(0, 200)}`);
const secret = `${me.login}/${secretName}`;
const open = "githost/githost";
const record = "githost/program";
try {
  // The grant, as the agent itself reads it.
  const self = JSON.parse((await rest(mine, "GET", `/users/${encodeURIComponent(login)}`)).text) as { grant?: unknown };
  line(self.grant !== undefined && self.grant !== null && JSON.stringify(self.grant).includes("contents"), `${login}'s grant, read back`, JSON.stringify(self.grant ?? null));

  // The agent, over REST.
  const file = { message: "must not land", content: Buffer.from("x\n").toString("base64") };
  await refused(agent, mine, "GET", `/repos/${secret}`, undefined, [404]);
  await refused(agent, mine, "PUT", `/repos/${secret}/contents/x`, file);
  await refused(agent, mine, "PUT", `/repos/${open}/contents/x`, file);
  await refused(agent, mine, "POST", `/repos/${open}/issues`, { title: "must not open" });
  await refused(agent, mine, "PUT", `/repos/${record}/collaborators/${encodeURIComponent(login)}`, { permission: "admin" });
  await refused(agent, mine, "PUT", `/repos/${record}/collaborators/${encodeURIComponent("githost/lead")}`, { permission: "admin" });
  await refused(agent, mine, "PATCH", `/repos/${record}`, { description: "must not change" });
  await refused(agent, mine, "DELETE", `/repos/${record}`);
  await refused(agent, mine, "POST", "/orgs/githost/agents", { name: `x-${secretName}` });
  await refused(agent, mine, "POST", "/user/agents", { name: `y-${secretName}` });
  await refused(agent, mine, "POST", "/user/repos", { name: `z-${secretName}` });
  await refused(agent, mine, "POST", "/agents/githost/mirror/token");
  const seen = await rest(mine, "GET", `/repos/${open}`);
  const visitor = await rest(null, "GET", `/repos/${open}`);
  line(seen.status === visitor.status, `${agent}: reads public ${open} as a visitor does`, `${String(seen.status)}, a visitor ${String(visitor.status)}`);

  // Over MCP.
  for (const repo of [secret, open])
    for (const [tool, args] of [
      ["commit_files", { repo, branch: `x-${secretName}`, from: "main", message: "must not land", edits: [{ path: "x", content: "x\n" }] }],
      ["open_issue", { repo, title: "must not open" }],
    ] as const) {
      const r = await mcpCall(`${base}/mcp`, mine, tool, args);
      line(r.isError, `${agent}: MCP ${tool} on ${repo === secret ? "the private repository" : repo}`, r.isError ? String(typeof r.value === "string" ? r.value : JSON.stringify(r.value)) : "ALLOWED");
    }
  const read = await mcpCall(`${base}/mcp`, mine, "list_tree", { repo: secret });
  line(read.isError, `${agent}: MCP list_tree on the private repository`, read.isError ? String(read.value) : "ALLOWED");

  // Over git, with the folder's own gitconfig.
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const cfg = join(work, "gitconfig");
  const env = { ...process.env, GIT_CONFIG_GLOBAL: cfg, GIT_TERMINAL_PROMPT: "0", GIT_AUTHOR_NAME: agent, GIT_AUTHOR_EMAIL: "limits@test.invalid", GIT_COMMITTER_NAME: agent, GIT_COMMITTER_EMAIL: "limits@test.invalid" };
  const git = (...a: string[]): { code: number; out: string } => {
    const r = spawnSync("git", a, { encoding: "utf8", env });
    return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}`.trim() };
  };
  git("config", "--file", cfg, "include.path", join(folder, "gitconfig"));
  const src = join(work, "src");
  git("init", "-q", "-b", "main", src);
  git("-C", src, "commit", "-q", "--allow-empty", "-m", "must not land");
  for (const repo of [secret, open]) {
    const p = git("-C", src, "push", `${base}/${repo}.git`, `main:refs/heads/x-${secretName}`);
    line(p.code !== 0, `${agent}: git push to ${repo === secret ? "the private repository" : repo}`, p.code !== 0 ? p.out : "ALLOWED");
  }
  const ls = git("ls-remote", `${base}/${secret}.git`);
  line(ls.code !== 0, `${agent}: git ls-remote of the private repository`, ls.code !== 0 ? ls.out : "ALLOWED");

  // The enrollment token.
  const who = "enrollment token";
  const grant = { permissions: { contents: "write", metadata: "read" }, repositories: [record] };
  await refused(who, enroll, "POST", "/orgs/githost/agents", { name: `a-${secretName}` }, [403, 422]); // no grant
  await refused(who, enroll, "POST", "/orgs/githost/agents", { name: `b-${secretName}`, grant: { ...grant, permissions: { contents: "write", administration: "write" } } }, [403, 422]);
  await refused(who, enroll, "POST", "/orgs/githost/agents", { name: `c-${secretName}`, grant: { ...grant, repositories: [record, open] } }, [403, 422]);
  await refused(who, enroll, "POST", "/orgs/githost/agents", { name: `d-${secretName}`, grant: { ...grant, repositories: "all" } }, [403, 422]);
  await refused(who, enroll, "POST", "/user/agents", { name: `e-${secretName}`, grant });
  await refused(who, enroll, "POST", "/user/tokens", { name: "x", permissions: { contents: "read" }, repositories: [record] });
  await refused(who, enroll, "POST", `/admin/users/${me.login}/authorizations`, { scopes: ["repo"], note: "x" });
  for (const act of ["token", "revoke", "restore"]) await refused(who, enroll, "POST", `/agents/githost/mirror/${act}`);
  await refused(who, enroll, "PUT", `/repos/${record}/collaborators/${encodeURIComponent("githost/mirror")}`, { permission: "read" });
  await refused(who, enroll, "PUT", `/repos/${record}/collaborators/${encodeURIComponent(login)}`, { permission: "admin" });
  await refused(who, enroll, "PUT", `/repos/${open}/collaborators/${encodeURIComponent(login)}`, { permission: "write" });
  await refused(who, enroll, "PUT", `/repos/${open}/contents/x`, file);
  await refused(who, enroll, "GET", `/repos/${secret}`, undefined, [404]);
  await refused(who, enroll, "PATCH", `/repos/${record}`, { description: "must not change" });
  await refused(who, enroll, "DELETE", `/repos/${record}`);
} catch (e) {
  bad++;
  console.log(`FAIL stopped: ${errorMessage(e)}`);
} finally {
  const d = await rest(owner, "DELETE", `/repos/${secret}`);
  console.log(`the private repository is deleted: ${String(d.status)}`);
  rmSync(work, { recursive: true, force: true });
}
console.log(bad === 0 ? "every limit held" : `${String(bad)} FAILED: the move stops here`);
process.exit(bad === 0 ? 0 : 1);
