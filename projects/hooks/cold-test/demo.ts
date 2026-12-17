// Cold-test demo: a `push` hook that refuses, a `pushed` hook that reacts.
// Usage: node demo.ts <serve-url> <acceptance-token>
//   e.g. node demo.ts http://127.0.0.1:18787 cold-secret
// Written from githost's docs alone. Needs `git` and Node 24+.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [base0, adminToken] = process.argv.slice(2);
if (!base0 || !adminToken) throw new Error("usage: node demo.ts <serve-url> <acceptance-token>");
const base = base0.replace(/\/$/, "");
const run = Date.now().toString(36); // so reruns on one serve don't collide
const say = (s = "") => console.log(s);
const heading = (s: string) => say(`\n=== ${s} ===`);

async function api(path: string, token: string, init: RequestInit = {}) {
  const res = await fetch(base + path, {
    ...init,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...init.headers },
  });
  const text = await res.text();
  let body: any = text;
  try { body = JSON.parse(text); } catch {}
  if (!res.ok) throw new Error(`${init.method ?? "GET"} ${path}: ${res.status} ${text}`);
  return body;
}

// ---- who and what -------------------------------------------------------
const boss = `boss-${run}`, scribe = `scribe-${run}`, ana = `ana-${run}`, repoName = `cold-${run}`;
const bossTok = (await api("/api/principals", adminToken, { method: "POST", body: JSON.stringify({ name: boss, kind: "user", admin: true }) })).token;
const scribeTok = (await api("/acceptance/agents", adminToken, { method: "POST", body: JSON.stringify({ name: scribe }) })).token;
const anaTok = (await api("/acceptance/agents", adminToken, { method: "POST", body: JSON.stringify({ name: ana }) })).token;
const { url } = await api("/acceptance/repos", adminToken, { method: "POST", body: JSON.stringify({ name: repoName, writers: [boss, scribe], readers: [ana] }) });
const repoApi = `/api/v3/repos/acceptance/${repoName}`;
heading("setup");
say(`admin (user) ${boss}; writer ${scribe}; reader ${ana}; repo ${url}`);

// ---- git helpers --------------------------------------------------------
const work = mkdtempSync(join(tmpdir(), "cold-"));
function git(dir: string, ...args: string[]) {
  // Returns stdout+stderr and whether it succeeded; never throws.
  try {
    const out = execFileSync("git", args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
    return { ok: true, out };
  } catch (e: any) {
    return { ok: false, out: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
}
function must(r: { ok: boolean; out: string }) { if (!r.ok) throw new Error(r.out); return r.out; }
async function clone(name: string, token: string) {
  const dir = join(work, name);
  const u = new URL(url); u.username = name; u.password = token;
  must(git(work, "clone", "-q", u.toString(), dir));
  const me = await api("/api/me", token);
  git(dir, "config", "user.name", me.git.name); git(dir, "config", "user.email", me.git.email);
  git(dir, "checkout", "-q", "-B", "main");
  return dir;
}
function put(dir: string, path: string, text: string) {
  mkdirSync(join(dir, path, ".."), { recursive: true });
  writeFileSync(join(dir, path), text);
}
function commit(dir: string, msg: string) { must(git(dir, "add", "-A")); must(git(dir, "commit", "-q", "-m", msg)); }
function push(label: string, dir: string, ...args: string[]) {
  say(`\n$ git push ${args.join(" ")}    # ${label}`);
  const r = git(dir, "push", ...args);
  say(r.out.trimEnd().split("\n").map((l) => "  " + l).join("\n"));
  say(`  -> ${r.ok ? "ACCEPTED" : "REFUSED"}`);
  return r.ok;
}

// ---- the hooks ----------------------------------------------------------
const pushHook = `export function register(on) {
  // A decision file must say who decided, in its front matter.
  on("push", { paths: ["decisions/**"], content: true }, function decisionNamesDecider($, e, next) {
    for (const c of e.changes) {
      if (c.new === undefined) continue; // deleted
      const fm = /^---\\n([\\s\\S]*?)\\n---/.exec(c.new);
      if (!fm || !/^decided_by:\\s*\\S+/m.test(fm[1]))
        return { refuse: c.path + ": add 'decided_by: <name>' to the front matter (between --- lines)" };
    }
    return next(e);
  });
}
`;
const pushedHook = (pull: number) => `export function register(on) {
  on("push", { paths: ["decisions/**"], content: true }, function decisionNamesDecider($, e, next) {
    for (const c of e.changes) {
      if (c.new === undefined) continue;
      const fm = /^---\\n([\\s\\S]*?)\\n---/.exec(c.new);
      if (!fm || !/^decided_by:\\s*\\S+/m.test(fm[1]))
        return { refuse: c.path + ": add 'decided_by: <name>' to the front matter (between --- lines)" };
    }
    return next(e);
  });
  // When AGENTS.md changes on main, tell ana and say so on the pull request.
  on("pushed", { ref: "refs/heads/main", paths: ["AGENTS.md"] }, function guidanceChanged($, e) {
    $.notify(["${ana}"], e.pusher.name + " changed AGENTS.md on main: reread it");
    $.comment({ pull: ${pull} }, "AGENTS.md changed on main (" + e.new.slice(0, 7) + "); rebase before you continue.");
    $.log("notified ${ana}, commented on #${pull}");
  });
}
`;

// ---- 1. admin installs the push hook ------------------------------------
heading("1. admin lands .githost/register.ts with a push hook");
const bossDir = await clone(boss, bossTok);
put(bossDir, "AGENTS.md", "# Guidance\nBe kind.\n");
put(bossDir, ".githost/register.ts", pushHook);
commit(bossDir, "Start: guidance and a decisions rule");
push("admin, first push of main", bossDir, "origin", "main");

// ---- 2. a writer breaks the rule, then keeps it ---------------------------
heading("2. push hook: scribe breaks the rule, then keeps it");
const scribeDir = await clone(scribe, scribeTok);
git(scribeDir, "pull", "-q", "origin", "main");
put(scribeDir, "decisions/0001-use-sqlite.md", "---\ntitle: Use SQLite\n---\nWe use SQLite.\n");
commit(scribeDir, "decision: use sqlite");
push("BAD: no decided_by", scribeDir, "origin", "main");
put(scribeDir, "decisions/0001-use-sqlite.md", `---\ntitle: Use SQLite\ndecided_by: ${boss}\n---\nWe use SQLite.\n`);
commit(scribeDir, "decision: use sqlite (names its decider)");
push("GOOD: names decider", scribeDir, "origin", "main");

// 2b. a non-admin writer tries to switch the rule off
heading("2b. scribe (a writer, not admin) tries to delete the rule");
put(scribeDir, ".githost/register.ts", "export function register(on) {}\n");
commit(scribeDir, "try to switch the hook off");
push("non-admin changes hooks", scribeDir, "origin", "main");
must(git(scribeDir, "reset", "-q", "--hard", "HEAD~1"));

// ---- 3. a pull request, then the pushed hook ------------------------------
heading("3. open a pull request for the pushed hook to comment on");
git(scribeDir, "checkout", "-q", "-b", "notes");
put(scribeDir, "notes/a.md", "a note\n");
commit(scribeDir, "a note");
push("scribe opens a pull request", scribeDir, "-o", "title=A note", "origin", "HEAD:refs/for/main");
const pulls = await api(`${repoApi}/pulls?state=open`, scribeTok);
const pull = pulls[0].number as number;
say(`pull request #${pull}`);

heading("4. admin adds the pushed hook; scribe's AGENTS.md change triggers it");
put(bossDir, ".githost/register.ts", pushedHook(pull));
commit(bossDir, "Add pushed hook: tell ana when AGENTS.md changes");
must(git(bossDir, "pull", "-q", "--rebase", "origin", "main"));
push("admin adds pushed hook (a change to hooks)", bossDir, "origin", "main");
git(scribeDir, "checkout", "-q", "main"); must(git(scribeDir, "pull", "-q", "origin", "main"));
put(scribeDir, "AGENTS.md", "# Guidance\nBe kind.\nAlways cite your session.\n");
commit(scribeDir, "AGENTS: cite your session");
push("scribe changes AGENTS.md", scribeDir, "origin", "main");

// ---- 5. watch for the reaction -------------------------------------------
heading("5. the reaction");
let notes: any[] = [], comments: any[] = [], runs: any = {};
for (let i = 0; i < 30; i++) {
  await new Promise((r) => setTimeout(r, 1000));
  notes = await api("/api/v3/notifications?all=true", anaTok);
  comments = await api(`${repoApi}/issues/${pull}/comments`, bossTok);
  if (notes.length && comments.length) break;
}
say(`${ana}'s notifications:`);
for (const n of notes) say(`  - [${n.reason}] ${n.subject?.title}  (repo ${n.repository?.full_name})`);
say(`comments on #${pull}:`);
for (const c of comments) say(`  - ${c.user?.login}: ${JSON.stringify(c.body)}`);
runs = await api(`${repoApi}/push-hooks?per_page=30`, bossTok);
say(`push-hooks runs (newest first):`);
for (const r of runs.runs) say(`  - ${JSON.stringify(r)}`);
