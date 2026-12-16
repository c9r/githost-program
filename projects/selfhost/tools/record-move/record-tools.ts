#!/usr/bin/env node
// record-tools.ts AGENTS_DIR AGENT OTHER
//
// Calls every MCP tool the server lists for an enrolled agent, live, as AGENT (a lead: it merges),
// with OTHER as the second party (assigned, messaged, reviewing), from what record-enroll.ts wrote
// in their folders. For the rehearsal only: it opens issues and pull requests and writes to the
// record's default branch, so it refuses any address that isn't loopback. A tool passes when it
// answers without an error; one the server lists and this doesn't call is a failure too, so a new
// tool can't be missed. Prints one line per call, then what failed. Node built-ins only.
// sh-sysdog, 2026-12-15.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { errorMessage } from "../dogfood-lib.ts";
import { mcpCall, mcpTools } from "./mcp.ts";

const [agentsDir, agentName, otherName] = process.argv.slice(2);
if (agentsDir === undefined || agentName === undefined || otherName === undefined) {
  console.error("usage: node record-tools.ts AGENTS_DIR AGENT OTHER");
  process.exit(2);
}
interface Agent {
  readonly login: string;
  readonly mcp: string;
  readonly api: string;
  readonly token: string;
}
function agentAt(name: string): Agent {
  const dir = join(agentsDir ?? "", name, ".githost");
  const env = Object.fromEntries(readFileSync(join(dir, "githost.env"), "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)])) as Record<string, string>;
  const { GITHOST_MCP_URL: mcp, GITHOST_API_URL: api, GITHOST_LOGIN: login } = env;
  if (mcp === undefined || api === undefined || login === undefined) throw new Error(`${dir}/githost.env lacks GITHOST_MCP_URL, GITHOST_API_URL or GITHOST_LOGIN`);
  if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(mcp).hostname)) throw new Error(`refusing ${mcp}: this writes to the record, so it runs only against a local rehearsal`);
  return { login, mcp, api, token: readFileSync(join(dir, "token"), "utf8").trim() };
}
const me = agentAt(agentName);
const other = agentAt(otherName);
const repo = process.env.RECORD_REPO ?? "githost/program";
const run = Date.now().toString(36);

const called = new Set<string>();
const failed: string[] = [];
/** The tool's answer as an object: its text is JSON, or a line of words and then JSON. */
function fields(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null) return value as Record<string, unknown>;
  const text = String(value);
  try {
    return JSON.parse(text.slice(text.indexOf("\n") + 1)) as Record<string, unknown>;
  } catch {
    return {};
  }
}
async function call(tool: string, args: Record<string, unknown> = {}, as: Agent = me): Promise<Record<string, unknown>> {
  called.add(tool);
  try {
    const r = await mcpCall(as.mcp, as.token, tool, args);
    const said = (typeof r.value === "string" ? r.value : JSON.stringify(r.value)).replace(/\s+/g, " ").slice(0, 170);
    console.log(`${r.isError ? "FAIL" : "ok  "} ${tool} (${as.login}): ${said}`);
    if (r.isError) failed.push(`${tool}: ${said}`);
    return fields(r.value);
  } catch (e) {
    console.log(`FAIL ${tool} (${as.login}): ${errorMessage(e)}`);
    failed.push(`${tool}: ${errorMessage(e)}`);
    return {};
  }
}
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

// Who, and reading the record.
await call("whoami");
await call("session");
await call("repos");
await call("record", { repo });
await call("board", { repo });
await call("schema", { repo });
await call("overlaps", { repo, path: "projects/selfhost" });
await call("list_tree", { repo });
await call("log", { repo, limit: 3 });
await call("search", { repo, query: "record" });
await call("project", { repo, path: "projects/selfhost" });

// Writing: a branch, a file, a watch on it by the other agent.
const file = `projects/selfhost/rehearsal-${run}.md`;
const branch = `rehearsal/${run}`;
const base = `rehearsal/${run}-base`;
await call("watch", { repo, id: `w-${run}`, paths: [file], ref: base }, other);
await call("commit_files", { repo, branch: base, from: "main", message: "rehearsal: a base", edits: [{ path: file, content: "one\n" }] });
const side = await call("commit_files", { repo, branch, from: base, message: "rehearsal: a change", edits: [{ path: `${file}.2`, content: "two\n" }] });
await call("read_file", { repo, path: file, ref: base });
// The record's own push hook has to judge a commit made here as it judges a push.
{
  const home = ["", "Users", "someone", "x"].join("/");
  const r = await mcpCall(me.mcp, me.token, "commit_files", { repo, branch, expect: side.commit, message: "rehearsal: a home path", edits: [{ path: `${file}.home`, content: `${home}\n` }] });
  const said = String(typeof r.value === "string" ? r.value : JSON.stringify(r.value)).replace(/\s+/g, " ");
  const refused = r.isError && said.includes("home path");
  console.log(`${refused ? "ok  " : "FAIL"} commit_files with a home path is refused by the hook: ${said.slice(0, 200)}`);
  if (!refused) failed.push("commit_files with a home path wasn't refused by the hook");
}
await call("compare", { repo, base, head: branch });

// Issues.
const issue = Number((await call("open_issue", { repo, title: `rehearsal ${run}`, markdown: "every tool, once", assignees: [other.login] })).number);
await call("issues", { repo, limit: 3 });
await call("issue", { repo, number: issue }, other);
await call("update_issue", { repo, number: issue, title: `rehearsal ${run}, renamed` });
const comment = await call("comment", { repo, number: issue, markdown: "a comment" }, other);
const commentId = Number(comment.comment ?? comment.id ?? comment.comment_id);
await call("edit_comment", { repo, comment: commentId, markdown: "a comment, edited" }, other);
await call("delete_comment", { repo, comment: commentId }, other);

// A pull request, reviewed, armed and disarmed, merged into the scratch base.
const pull = Number((await call("open_pull_request", { repo, head: branch, base, title: `rehearsal ${run}` })).number);
await call("pull_request", { repo, number: pull }, other);
await call("pull_files", { repo, number: pull }, other);
await call("update_pull_request", { repo, number: pull, body: "every tool, once" });
await call("review_pull_request", { repo, number: pull, event: "APPROVE", body: "fine" }, other);
await call("cancel_merge", { repo, number: pull });
await call("merge_pull_request", { repo, number: pull, when: "now" });

// Decisions, on the default branch.
const decision = (n: string): string => `projects/selfhost/decisions/rehearsal-${run}-${n}.md`;
const ask = (path: string): Promise<Record<string, unknown>> => call("ask_decision", { repo, path, title: `Rehearsal ${run}`, question: "Which?", options: ["this", "that"], recommend: "this", for: [other.login] });
await ask(decision("a"));
await ask(decision("b"));
await wait(5000); // the record lists a new file within seconds
await call("decision", { repo, path: decision("a") });
await call("decide", { repo, path: decision("a"), option: "this" }, other);
await call("record_reported_decision", { repo, path: decision("b"), decided: "that" });
const item = `projects/selfhost/issues/rehearsal-${run}.md`;
const tip = ((await call("log", { repo, limit: 1 })).commits as { oid: string }[] | undefined)?.[0]?.oid;
await call("commit_files", { repo, branch: "main", expect: tip, message: "rehearsal: an issue file", edits: [{ path: item, content: `---\nstate: todo\nrank: 0\n---\n# Rehearsal ${run}\n\n- [ ] one part\n` }] });
// The record's index follows a commit in the background: up to a minute, and say how long it took.
// The project's own board (`path`), and ranked first, since a column lists 50 cards by rank, then path
// (githost/sd-boardlag, 2026-12-16: `project` isn't the tool's argument, and was dropped unsaid).
const committed = Date.now();
while (Date.now() - committed < 60_000 && !JSON.stringify((await mcpCall(me.mcp, me.token, "board", { repo, path: "projects/selfhost" })).value).includes(`rehearsal-${run}`)) await wait(1000);
console.log(`     the board shows the new issue file, or not, after ${((Date.now() - committed) / 1000).toFixed(0)} s`);
await call("promote", { repo, subject: `file:${item}`, item: "one part" });

// The inbox: a message, its delivery, the notification an assignment makes.
await call("send", { to: [other.login], text: "rehearsal: hello" });
const taken = await call("take_delivery", { wait: 5 }, other);
const id = /"id":"([^"]+)"/.exec(JSON.stringify(taken))?.[1];
if (id !== undefined) await call("ack_delivery", { id }, other);
for (let i = 0; i < 30; i++) {
  const all = await mcpCall(other.mcp, other.token, "notifications", {});
  if (JSON.stringify(all.value).includes('"threads":[{')) break;
  await wait(2000);
}
const threads = (await call("notifications", { all: true }, other)).threads as { threadId?: number | string; id?: string }[] | undefined;
await call("read_notification", { id: String(threads?.[0]?.id ?? threads?.[0]?.threadId ?? "") }, other);
await call("watches", {}, other);
await call("unwatch", { repo, id: `w-${run}` }, other);

// Supervision: an agent of its own.
const child = `${me.login.split("/")[0] ?? ""}/t-${run}`;
await call("agents");
// No tool makes an agent: the API does, as its maker.
const made = await fetch(`${me.api}/api/v3/user/agents`, { method: "POST", headers: { authorization: `Bearer ${me.token}`, "content-type": "application/json" }, body: JSON.stringify({ name: `t-${run}`, grant: { permissions: { contents: "write", issues: "write", metadata: "read" }, repositories: [repo] } }) });
if (made.status !== 201) failed.push(`making ${child}: ${String(made.status)} ${(await made.text()).slice(0, 200)}`);
await call("start_agent", { agent: child, goal: { repo, number: issue }, message: "rehearsal" });
await call("agent", { agent: child });
await call("set_goal", { agent: child, goal: { repo, number: issue } });
await call("fund", { agent: child, amount_usd: 1 });
await call("budget", { agent: child });
await call("transcript", { agent: child });
await call("renew_agent", { agent: child });
await call("stop_agent", { agent: child });
await call("report_usage", { session: "none", turns: [] });
await call("retire_agent", { agent: child });

const listed = await mcpTools(me.mcp, me.token);
const missed = listed.filter((t) => !called.has(t));
for (const t of missed) failed.push(`${t}: listed, not called here`);
console.log(`\n${String(listed.length)} tools listed, ${String(called.size)} called, ${String(failed.length)} failures`);
for (const f of failed) console.log(`  ${f}`);
process.exit(failed.length === 0 ? 0 : 1);
