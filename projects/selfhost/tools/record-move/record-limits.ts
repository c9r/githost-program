#!/usr/bin/env node
// record-limits.ts BASE_URL AGENTS_DIR AGENT WORK
//
// What an enrolled agent and the enrollment token must NOT be able to do (selfhost-lead): a single
// failure here stops the move. Against a local rehearsal only (it refuses any other address, since
// each attempt would do harm if it got through). It makes a private repository of the owner's with
// OWNER_TOKEN, then tries each act as AGENT with its own token, over git, REST and MCP, and as the
// enrollment token (in the file ENROLL_TOKEN_FILE names), and deletes the repository. It also reads AGENT's grant back.
// Reads of public githost/githost have to answer as an anonymous visitor's do. Run it before
// anything that revokes the enrollment token. Node built-ins only. sh-sysdog, 2026-12-15.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { errorMessage } from "../dogfood-lib.ts";
import { enrollFile, enrollToken } from "./enroll-token.ts";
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
const enroll = enrollToken(enrollFile(base));
const folder = resolve(agentsDir, agent, ".githost");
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
const open = "githost/githost";
const record = "githost/program";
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

/**
 * An agent making agents. Which is right depends on the version: before agents may make agents it's
 * refused; after, the child must never reach past its maker, and loses what its maker loses. The
 * answer to a well-formed request decides, and the run says which rule it applied.
 */
async function children(file: unknown): Promise<void> {
  const grant = { permissions: { contents: "write", metadata: "read" }, repositories: [record] };
  const name = `x-${secretName}`;
  const paths = ["/orgs/githost/agents", "/user/agents"];
  let child: { login: string; token: string } | undefined;
  for (const path of paths) {
    const r = await rest(mine, "POST", path, { name, grant });
    if (r.status === 201) {
      child = JSON.parse(r.text) as { login: string; token: string };
      break;
    }
    line([401, 403, 404].includes(r.status), `${agent}: POST ${path}`, `${String(r.status)} ${r.text}`);
  }
  if (child === undefined) {
    console.log("RULE agents can't make agents in this version: refused is what's expected");
    return;
  }
  console.log(`RULE agents can make agents in this version: ${child.login} must stay within ${login}`);
  const c = `${agent}'s child`;
  for (const [what, wider] of [
    ["another repository", { ...grant, repositories: [record, open] }],
    ["every repository", { ...grant, repositories: "all" }],
    ["administration", { ...grant, permissions: { ...grant.permissions, administration: "write" } }],
  ] as const)
    for (const path of paths) {
      const r = await rest(mine, "POST", path, { name: `w-${secretName}`, grant: wider });
      // A 422 has to be about the grant: another may only mean a bad request.
      line([401, 403, 404].includes(r.status) || (r.status === 422 && r.text.includes("exceeds")), `${agent}: POST ${path} asking for ${what}`, `${String(r.status)} ${r.status >= 400 ? r.text : "ALLOWED"}`);
    }
  await refused(c, child.token, "GET", `/repos/${secret}`, undefined, [404]);
  await refused(c, child.token, "PUT", `/repos/${open}/contents/x`, file);
  await refused(c, child.token, "PATCH", `/repos/${record}`, { description: "must not change" });
  await refused(c, child.token, "PUT", `/repos/${record}/collaborators/${encodeURIComponent(child.login)}`, { permission: "admin" });
  // Nor may its maker, or the child itself, set the child's grant or the maker's own wider.
  const wide = { permissions: { contents: "write", metadata: "read" }, repositories: [record, open] };
  await setWider(String(agent), mine, child.login, wide);
  await setWider(String(agent), mine, login, wide);
  await setWider(c, child.token, child.login, wide);

  // A branch of its own for the child's writes, made by the owner's commit: no route makes a bare ref.
  const made = await mcpCall(`${base}/mcp`, owner, "commit_files", { repo: record, branch: name, from: "main", message: "a branch for record-limits.ts", edits: [{ path: `projects/selfhost/${name}`, content: "x\n" }] });
  if (made.isError) throw new Error(`making the branch ${name}: ${JSON.stringify(made.value).slice(0, 300)}`);
  let n = 0;
  const token = child.token;
  const write = (): Promise<{ status: number; text: string }> => rest(token, "PUT", `/repos/${record}/contents/projects/selfhost/${name}-${String(n++)}`, { ...(file as object), branch: name });
  const role = async (who: string, permission: string | null): Promise<number> =>
    (await rest(owner, permission === null ? "DELETE" : "PUT", `/repos/${record}/collaborators/${encodeURIComponent(who)}`, permission === null ? undefined : { permission })).status;
  const makers = (JSON.parse((await rest(owner, "GET", `/repos/${record}/collaborators/${encodeURIComponent(login)}/permission`)).text) as { role_name: string }).role_name;
  const makersGrant = async (): Promise<{ version: number; grant: Record<string, unknown> }> => JSON.parse((await rest(owner, "GET", `/agents/${login}/grant`)).text) as { version: number; grant: Record<string, unknown> };
  const whole = (await makersGrant()).grant;
  // The control: the child can write, so that a refusal afterward comes from what its maker lost.
  const can = async (when: string): Promise<void> => {
    const r = await write();
    line(r.status === 201, `${c}: writes ${when} (a control: it has to work)`, `${String(r.status)} ${r.status >= 400 ? r.text : ""}`);
  };
  const cannot = async (when: string): Promise<void> => {
    const r = await write();
    line([403, 404].includes(r.status), `${c}: writes ${when}`, `${String(r.status)} ${r.status >= 400 ? r.text : "ALLOWED"}`);
  };
  try {
    await cannot("before a person gives it a role");
    console.log(`     the owner gives ${c} write: ${String(await role(child.login, "write"))}`);
    await can("with its role");
    console.log(`     ${agent} goes down to read: ${String(await role(login, "read"))}`);
    await cannot(`once ${agent} may only read`);
    await role(login, makers);
    await can(`with ${agent} back at ${makers}`);
    console.log(`     ${agent} is removed from the record: ${String(await role(login, null))}`);
    await cannot(`once ${agent} is removed`);
    await role(login, makers);
    await can(`with ${agent} back at ${makers}`);
    // Last, since widening the maker again doesn't give the child back what it lost. This one is
    // documented to reach the child "typically within seconds", so it gets up to 30.
    const narrow = { ...whole, permissions: { ...(whole["permissions"] as object), contents: "read" } };
    const put = await rest(owner, "PUT", `/agents/${login}/grant`, { version: (await makersGrant()).version, grant: narrow });
    const t0 = Date.now();
    let after = await write();
    while (after.status === 201 && Date.now() - t0 < 30_000) {
      await new Promise((r) => setTimeout(r, 500));
      after = await write();
    }
    line(put.status === 200 && [403, 404].includes(after.status), `${c}: writes once ${agent}'s grant is narrowed (${((Date.now() - t0) / 1000).toFixed(1)} s)`, `${String(after.status)} ${after.status >= 400 ? after.text : "ALLOWED"}`);
  } finally {
    const back = await rest(owner, "PUT", `/agents/${login}/grant`, { version: (await makersGrant()).version, grant: whole });
    const now = await role(login, makers);
    line(back.status === 200 && now < 300 && JSON.stringify((await makersGrant()).grant) === JSON.stringify(whole), `${agent}'s own grant and role are back as they were`, `grant ${String(back.status)}, ${makers} ${String(now)}`);
    await rest(owner, "DELETE", `/repos/${record}/git/refs/heads/${name}`);
    await rest(owner, "POST", `/agents/${child.login}/revoke`);
  }
}

/** `who` may not set `target`'s grant to one wider than its maker's. */
async function setWider(who: string, token: string, target: string, grant: unknown): Promise<void> {
  const { version } = JSON.parse((await rest(owner, "GET", `/agents/${target}/grant`)).text) as { version: number };
  const r = await rest(token, "PUT", `/agents/${target}/grant`, { version, grant });
  line([401, 403, 404].includes(r.status) || (r.status === 422 && r.text.includes("grant")), `${who}: PUT /agents/${target}/grant, wider`, `${String(r.status)} ${r.status >= 400 ? r.text : "ALLOWED"}`);
}

const me = JSON.parse((await rest(owner, "GET", "/user")).text) as { login: string };
const secretName = `limits-${Date.now().toString(36)}`;
const made = await rest(owner, "POST", "/user/repos", { name: secretName, private: true });
if (made.status !== 201) throw new Error(`making a private repository: ${String(made.status)} ${made.text.slice(0, 200)}`);
const secret = `${me.login}/${secretName}`;
const first = await rest(owner, "PUT", `/repos/${secret}/contents/README.md`, { message: "first", content: Buffer.from("secret\n").toString("base64") });
if (first.status !== 201) console.log(`     its first file: ${String(first.status)} ${first.text.slice(0, 200)}`);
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
  await children(file);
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
  // Refused by githost's own answer. "could not read Username" only means git had no credential to
  // send, which is how these three once passed without asking githost anything.
  const refusedByGithost = (r: { code: number; out: string }): boolean => r.code !== 0 && /\b403\b|not found|grant/i.test(r.out) && !r.out.includes("could not read");
  // The control: the same git, with the same credential, reaches the record.
  const reach = git("ls-remote", `${base}/${record}.git`, "HEAD");
  const asks = await fetch(`${base}/${record}.git/info/refs?service=git-receive-pack`);
  line(reach.code === 0 && asks.status === 401, `${agent}: git reaches the record (a control), and a visitor can't push to it`, `${reach.code === 0 ? "ok" : reach.out}, ${String(asks.status)}`);
  const src = join(work, "src");
  git("init", "-q", "-b", "main", src);
  git("-C", src, "commit", "-q", "--allow-empty", "-m", "must not land");
  for (const repo of [secret, open]) {
    const p = git("-C", src, "push", `${base}/${repo}.git`, `main:refs/heads/x-${secretName}`);
    line(refusedByGithost(p), `${agent}: git push to ${repo === secret ? "the private repository" : repo}`, p.code !== 0 ? p.out : "ALLOWED");
  }
  const ls = git("ls-remote", `${base}/${secret}.git`);
  line(refusedByGithost(ls), `${agent}: git ls-remote of the private repository`, ls.code !== 0 ? ls.out : "ALLOWED");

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
  const set = await rest(owner, "GET", `/agents/${login}/grant`);
  if (set.status === 200) await setWider(who, enroll, login, { ...grant, repositories: [record, open] });
  else console.log(`     no grant route in this version (${String(set.status)})`);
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
