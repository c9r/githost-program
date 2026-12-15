// seed-mirror.ts <workdir>: make today's githost main hold the web port's stand-in fixture
// (apps/web/test/mock/repo.ts and auth-worker.ts in the port), so main and the port can be compared
// page for page. Standalone (node built-ins only); the calls are scripts/seed-demo.ts's.
//   BASE=http://127.0.0.1:8911 ACCEPTANCE_TOKEN=… node seed-mirror.ts [--inbox] [--org] [--runners] [--ci] <workdir>
// Writes <workdir>/seed.json: { base, human, token, agents: [{ name, token }], repos: { atlas, "empty-repo" } },
// with --inbox or --org, others: [{ name: "grace", token }] (and hopper's with --org), with --inbox,
// threads: { pull, mention } (the ids of ada's two threads), with --org, org: { login, agents, teams },
// with --runners, runners: { mine, org } (laptop's and rack's ids), and with --ci, ci: { run, queued,
// job, check }.
//
// What it makes: ada (a human site administrator, "Ada Lovelace", bio "Writes the first programs."),
// her agent builder-1, and acceptance/atlas ("A CSV toolkit written by agents.") with branches main,
// parser, docs and agents/builder-1/csv, tag v0.1, labels bug and docs, milestone v1.0 (open), and in
// this order: pull #1 "Initial parser" (ada, squash-merged), pull #2 "Document the parse API" (ada,
// docs, approved, mergeable), pull #3 "Quote-aware CSV parsing" (builder-1, bug, conflicting with
// main), issue #4 "Header row detection" (builder-1, closed), issue #5 "Empty input crashes parse()"
// (ada, bug, assigned builder-1, two comments). Also the fixture's empty repository, empty-repo. main
// is protected, as the fixture's is. Host times follow the fixture's (its "now" is 2026-12-09 12:00 UTC)
// through PUT /api/dev/clock when the host runs with GITHOST_DEV_CLOCK=1; the clock is put back at the end.
//
// Where main can't (or this seed doesn't) mirror the fixture:
// - waitingOn (#2 "merger: ada", #3 "author: builder-1"): main has no such field; it derives what it shows.
// - #2's approval needs a reviewer who is neither ada nor her agent (main's author rule: the author's own
//   agents never count), and the fixture names none. A third person, `reviewer` (a human, a writer on
//   atlas), approves it. That account is not in the fixture.
// - Object ids, sizes and the fixture's commit graph: the fixture's histories don't agree with each other
//   (csv's tip is main's child, yet #3 conflicts; #1 merged by squash, yet main's tip is "Add parse()").
//   Here: "Initial commit" (v0.1) -> squash of #1 -> a change to src/parse.ts on main after csv branched.
// - Times: the fixture's issue #4 opens (now-54h) before #2 and #3 (now-27h, now-25h) yet has the higher
//   number; numbers follow creation order on main, so the clock is set back for #4. Commit dates are the
//   commits' own and don't all match the fixture's (whose dates contradict its pulls' times).
// - Milestone v1.0's openIssues is 1 in the fixture, but no issue there has a milestone; none is set here.
// - The fixture's 100 topic/NNN refs (for the ref picker's "first 100") are not pushed: its branches
//   page lists only main and csv, and they would crowd main's branches page.
// - Comment bodies on #5 and pull/issue bodies: the fixture has none ("" bodies, a comment count of 2);
//   the two comments' text here is made up.
//
// --inbox: also ada's notifications Inbox as the fixture's (repo.ts `threads`), newest first:
//   pull #3, review_requested, unread, from grace, now-1h (grace requests ada's review);
//   issue #5, mention, read, from grace, now-5h (grace comments "@ada …", ada reads the thread,
//   then grace deletes the comment so #5 keeps the fixture's 2 comments; the thread stays).
// grace is a human, a writer on atlas (in the fixture: account 102, login only).
// So that the base seed leaves ada no threads (the fixture's Inbox has none from it, read or not),
// ada mutes atlas from its creation until the base seed is done, then unmutes it; anything that
// still reached her (a late delivery) is marked done, which drops it from both of main's lists as
// the fixture's has none. Muting rather than marking done afterwards is for #5: a thread's time
// only ever moves forward on main, and builder-1's comment (now-3h) would hold it later than now-5h.
// Not mirrored:
// - thread 42, grace's message "Can you look at the parser?": main lets an account message only
//   accounts under the same person (events/messages.ts rootOf); grace and ada are two people, so
//   POST /users/ada/messages from grace is a 404. (main's reason for a message is "message", the
//   fixture's "manual".)
// - thread 44, the account notice "You've used 80% of your plan's storage": main's only storage
//   notice comes from plans (PLANS unset in serve.ts's dev host, so off), goes to the repository
//   owner's account (acceptance, an org: its owners), at the plan page, and reads
//   "acceptance: storage X of Y (80%) on the <plan> plan. …", not the fixture's words.
//
// --org: the acceptance org's people and teams as the fixture's (repo.ts TENANTS.t1, auth.ts ORG,
// repo-worker.ts seedDirectory), for /orgs, /orgs/acceptance/people and /orgs/acceptance/teams.
// On main, acceptance (atlas's owner) is the built-in org (accounts/create.ts ensureAcceptanceOrg:
// id 1, name "Acceptance", no owners, base role none), made the first time it's named; here it is
// named at the fixture's org date (2026-11-01). Its people come in by main's own rules (threat
// review H6): a site administrator invites ada as owner and she accepts; she invites grace (who
// accepts) and hopper (a human, made here; the invitation stays pending); she makes the org's
// agent acceptance/scout (POST /api/v3/orgs/acceptance/agents), which joins at once as the org's
// own. The base role is read, as the fixture's. Teams Core (ada, grace) and Reviewers (grace).
// ada's /orgs lists acceptance alone, as its owner. grace is a writer on atlas, as with --inbox.
// Not mirrored:
// - Team members: the fixture gives only counts (Core 2, Reviewers 1), so who is on each is chosen
//   here. Descriptions and privacy: the fixture has none, and main keeps neither (v3 POST teams
//   takes name only); a team's slug is its name's (core, reviewers), as the fixture's.
// - Member order: the fixture's Tenant lists by account id (ada, grace, scout); main lists by
//   login, so acceptance/scout comes first.
// - Ids: the fixture's accounts (101–103, scout 2^40+1) aren't main's.
// - hopper's invitation is made on the real clock (it lasts 7 days on main; see below), so it is
//   pending for a week after seeding, not forever as the fixture's is: reseed after that.
//
// --runners (implies --org): the fixture's two runners (repo.ts RunnerQueueDomain, auth-worker.ts
// runner()), for /settings/runners[/<id>] and /orgs/acceptance/settings/runners[/<id>]: ada's
// "laptop" and acceptance's "rack", each kind local, capacity 4, registered by ada at now-900h
// (2026-11-02; with --runners ada owns acceptance from now-901h, not now-720h, so she can).
// Each, through main's runner protocol: a start at now-5h, its first lease let lapse and taken
// again (2 tries), failed "claude: not logged in on this machine"; a start at now-2h, acked ok, so
// its session runs since now-2h; one report at now-1h (that session running, its agent's folder
// 3 MiB, 120 GB free disk). main keeps the last report (runner-queue-sql.ts reconcile: seen_at,
// disk_free, folders), so no runner process is left running. seed.json: runners: { mine, org },
// main's ids (16 hex digits) where the fixture's are r1 and r2.
// Not mirrored:
// - laptop's agent: the fixture runs acceptance/scout's session on both runners, but on main an
//   agent runs only on its owner's runners and has at most one live session. rack runs scout's;
//   laptop runs ada's own agent builder-1's (session, folder and both jobs), the same story.
// - The failed job finishes at now-5h+3min (after its lapsed lease); the fixture's at now-5h.
// - Online: main says online when the last report is under 3 minutes old by the web's own clock,
//   so a report at now-1h reads offline, "reported" a date, as the fixture's (at now-1h) does.
// - Ids: sessions, jobs and runners have main's ids (the fixture's s0/s1, j1/j2, r1/r2).
// - Session native ids: the fixture's is null; main's ack leaves it null too when none is given.
//
// --ci: atlas's CI as the fixture's (repo.ts ciWorkflow, ciRuns, ciJobs, ciCheck), for
// /acceptance/atlas/actions, …/actions/runs/<id> and …/actions/jobs/<id>. Played as main's own CI
// seed does (scripts/seed-ci.ts): the runner's side of the contract through /internal/ci/*, with
// the gateway's INTERNAL_SECRET. So --ci needs serve started with INTERNAL_SECRET=<the same, at
// least 32 characters> in the environment of both serve and this script, and with RUNNER_URL set
// to a loopback port nothing listens on (serve then starts no runner of its own: one that took
// ada's dispatch would end the queued run). seed.json: ci: { run, queued, job, check }, main's ids.
// - The failed run (fixture 11): workflow CI, push to main by builder-1, "Parse quoted fields",
//   registered at now-4h on the commit that was main's tip then (the squash of #1, main~1), jobs
//   build (Check out, Build: success) and test (needs build; Check out success, Run tests failure),
//   each from now-4h for 40 s, steps 10 s; the run's last update at now-4h+90s. job: test's id.
// - The queued run (fixture 12): ada dispatches CI on main (POST …/actions/workflows/ci.yml/
//   dispatches); no runner answers, so it stays queued with waiting_for_runner.
// - check: the fixture's check run 30, lint (not a job): builder-1 posts it (POST …/check-runs),
//   success, on the same commit at now-4h.
// Not mirrored:
// - The workflow's path: main runs only .github/workflows/*.yml, so .github/workflows/ci.yml, not
//   the fixture's .githost/workflows/ci.yml. No workflow file is pushed (the fixture's tree has
//   none either, and a commit would change the code pages); main's registration doesn't read it.
// - The head commit: the fixture's is a made-up ccc…c; here, main~1 for the failed run (it shows
//   on the commits page, not on main's tip) and main's tip for the queued one.
// - The queued run's event and title: main makes a queued run that waits for a runner only for a
//   workflow_dispatch (a push's run exists only once a runner registers it), so its event is
//   workflow_dispatch, not push, and it has no head-commit title ("Read headers"). Its
//   waiting_for_runner says main's own words (tries, last_error "runner unreachable: …"), not the
//   fixture's tries 2, "no runner".
// - The queued run's time: on the real clock, an hour back, not the fixture's (now-1h): main fails
//   a run no runner took within 6 hours, and the fixture's now is days behind the real clock. It
//   reads queued for 5 hours after seeding; reseed after that.
// - The failed run's dispatch id is made up (a push's comes from the events queue, which this seed
//   doesn't wait on); nothing shows it.
// - Run numbers: main's are 1 (failed) and 2 (queued); the fixture's 4 and 5. Ids are main's (the
//   fixture's 11, 12, jobs 21, 22, check 30).
// - Logs: the fixture's say "stored" and its pages show no lines; main's job page reads the log,
//   so each job gets a short one (its steps' markers, and test's failure line).
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ARGS = process.argv.slice(2),
  INBOX = ARGS.includes("--inbox"),
  RUNNERS = ARGS.includes("--runners"),
  ORG = RUNNERS || ARGS.includes("--org"),
  AGENTS = ARGS.includes("--agents"),
  TOKENS = ARGS.includes("--tokens"),
  WATCHING = ARGS.includes("--watching"),
  COLLAB4 = ARGS.includes("--collab4"),
  CI = ARGS.includes("--ci"),
  RELEASES = ARGS.includes("--releases"),
  KEPT = ARGS.includes("--kept");
const BASE = process.env.BASE ?? "",
  ADMIN = process.env.ACCEPTANCE_TOKEN ?? "",
  WORK = ARGS.find((a) => !a.startsWith("--")) ?? "";
if (BASE === "" || ADMIN === "" || WORK === "")
  throw new Error("usage: BASE=… ACCEPTANCE_TOKEN=… [INTERNAL_SECRET=…] node seed-mirror.ts [--inbox] [--org] [--runners] [--ci] <workdir>");
// --ci: the gateway's INTERNAL_SECRET, which serve was started with (see the note at the top).
const SECRET = process.env.INTERNAL_SECRET ?? "";
if (CI && SECRET.length < 32)
  throw new Error("--ci needs INTERNAL_SECRET (at least 32 characters), the one serve was started with, and serve's RUNNER_URL at a port nothing listens on");

interface Who {
  name: string;
  token: string;
}
interface Resp {
  number: number;
  id: number;
  token: string;
  sha: string;
  merged: boolean;
  mergeable: boolean | null;
  mergeable_state: string;
  state: string;
}

rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });

async function api<T = Resp>(method: string, path: string, body?: unknown, token: string = ADMIN): Promise<T> {
  const r = await fetch(BASE + path, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : null,
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${t}`);
  return (t !== "" ? JSON.parse(t) : null) as T;
}

const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_CONFIG_NOSYSTEM: "1", HOME: WORK };
// git itself, found once (macOS's /usr/bin/git shim is slow with HOME moved; seed-demo.ts does the same).
const GIT = ((): string => {
  const real = join(execFileSync("git", ["--exec-path"], { encoding: "utf8" }).trim(), "git");
  return existsSync(real) ? real : "git";
})();
const git = (cwd: string, ...a: string[]) =>
  execFileSync(GIT, a, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const url = (repo: string, who: Who) => BASE.replace("://", `://${who.name}:${who.token}@`) + `/${repo}.git`;

// The fixture's clock: its "now", and times as hours before it.
const NOW = Date.UTC(2026, 11, 9, 12, 0, 0);
const HOUR = 3_600_000;
const at = (hoursAgo: number) => new Date(NOW - hoursAgo * HOUR).toISOString();
let clockOk = true;
/** Make the host's clock read `hoursAgo` hours before the fixture's now; null: the real clock. */
async function clock(hoursAgo: number | null) {
  if (!clockOk) return;
  const r = await fetch(BASE + "/api/dev/clock", {
    method: "PUT",
    headers: { authorization: `Bearer ${ADMIN}`, "content-type": "application/json" },
    body: JSON.stringify({ at: hoursAgo === null ? null : at(hoursAgo) }),
  });
  if (!r.ok) {
    clockOk = false;
    console.error(`seed-mirror: no dev clock (${r.status}); host times will read "just now". Serve with GITHOST_DEV_CLOCK=1.`);
  }
}

/** The fixture's commit signatures (repo.ts sig()). */
const SIG = {
  ada: { name: "Ada Lovelace", email: "ada.lovelace@example.com" },
  builder: { name: "Builder One", email: "builder.one@example.com" },
};
function commit(dir: string, sig: { name: string; email: string }, msg: string, files: Record<string, string>, hoursAgo: number) {
  for (const [p, c] of Object.entries(files)) {
    mkdirSync(join(dir, p, ".."), { recursive: true });
    writeFileSync(join(dir, p), c);
    if (p.endsWith(".sh")) chmodSync(join(dir, p), 0o755);
  }
  git(dir, "add", "-A");
  execFileSync(GIT, ["commit", "-qm", msg], {
    cwd: dir,
    env: {
      ...env,
      GIT_AUTHOR_NAME: sig.name,
      GIT_AUTHOR_EMAIL: sig.email,
      GIT_COMMITTER_NAME: sig.name,
      GIT_COMMITTER_EMAIL: sig.email,
      GIT_AUTHOR_DATE: at(hoursAgo),
      GIT_COMMITTER_DATE: at(hoursAgo),
    },
  });
}

// --- People -------------------------------------------------------------------------------------
await clock(24 * 38); // ada's account dates from 2026-11-01 in the fixture
const mk = (name: string, kind: string, admin: boolean, owner?: string) =>
  api<Who>("POST", "/api/principals", { name, kind, admin, ...(owner !== undefined ? { owner } : {}) });
const ada = await mk("ada", "user", true);
const builder = await mk("builder-1", "agent", false, "ada");
const reviewer = await mk("reviewer", "user", false); // not in the fixture: see the note at the top
await api("PATCH", "/api/v3/user", { name: "Ada Lovelace", bio: "Writes the first programs." }, ada.token);
// --inbox: who writes to ada's Inbox; --org: a member of acceptance.
const grace = INBOX || ORG ? await mk("grace", "user", false) : undefined;
// --org: the built-in acceptance org is made when first named: at the fixture's org date.
const hopper = ORG ? await mk("hopper", "user", false) : undefined;
if (ORG) await api("GET", "/api/orgs/acceptance");

// --- Repositories ---------------------------------------------------------------------------------
await clock(72);
await api("POST", "/api/repos", { name: "atlas", writers: ["ada", "builder-1", "reviewer", ...(grace ? [grace.name] : [])] });
// --inbox: nothing the base seed does reaches ada's Inbox (see the note at the top).
const SUB = "/api/v3/repos/acceptance/atlas/subscription";
if (INBOX) await api("PUT", SUB, { ignored: true }, ada.token);
await api("PATCH", "/api/v3/repos/acceptance/atlas", { description: "A CSV toolkit written by agents." }, ada.token);
await api("POST", "/api/repos", { name: "empty-repo", writers: ["ada"] });
for (const [name, color] of [
  ["bug", "d73a4a"],
  ["docs", "0075ca"],
])
  await api("POST", "/api/repos/atlas/labels", { name, color }, ada.token);
await api("POST", "/api/repos/atlas/milestones", { title: "v1.0" }, ada.token);

const README = '# atlas\n\nA CSV toolkit written by agents.\n\n```\nparse("a,b")\n```\n';
const BUILD = "#!/bin/sh\n# Build atlas: type-check, then bundle src/ into dist/.\nset -eu\ncd \"$(dirname \"$0\")\"\nnpx tsc --noEmit -p .\nnpx esbuild src/parse.ts --bundle --format=esm --outfile=dist/parse.js\n";
const PARSE = 'export function parse(input: string) {\n  const parts = input.split(",");\n  return parts.map((p) => p.trim());\n}\n\nexport default parse;\n';

const A = join(WORK, "atlas");
git(WORK, "clone", "-q", url("atlas", ada), A);
git(A, "checkout", "-q", "-b", "main");
commit(A, SIG.ada, "Initial commit", { "README.md": README, "build.sh": BUILD }, 74);
git(A, "push", "-q", "origin", "main");
git(A, "tag", "v0.1");
git(A, "push", "-q", "origin", "refs/tags/v0.1");

// #1: Initial parser, from parser, squash-merged.
git(A, "checkout", "-q", "-b", "parser");
commit(A, SIG.ada, "Add parse()", { "src/parse.ts": PARSE }, 73);
git(A, "push", "-q", "origin", "parser");
const p1 = await api("POST", "/api/repos/atlas/pulls", { title: "Initial parser", head: "parser", base: "main", body: "" }, ada.token);
await clock(48);
await api("PUT", `/api/repos/atlas/pulls/${p1.number}/merge`, { merge_method: "squash" }, ada.token);
git(A, "fetch", "-q", "origin");
git(A, "checkout", "-q", "-B", "main", "origin/main");

// #2: Document the parse API, from docs; approved, mergeable.
git(A, "checkout", "-q", "-b", "docs");
commit(A, SIG.ada, "Document parse()", {
  "README.md": README + "\n## API\n\n`parse(input: string): string[]` splits one CSV line on commas and trims each field.\n",
}, 28);
git(A, "push", "-q", "origin", "docs");
await clock(27);
const p2 = await api("POST", "/api/repos/atlas/pulls", { title: "Document the parse API", head: "docs", base: "main", body: "" }, ada.token);
await api("PATCH", `/api/repos/atlas/issues/${p2.number}`, { labels: ["docs"] }, ada.token);

// #3: Quote-aware CSV parsing, builder-1's, from agents/builder-1/csv.
git(A, "checkout", "-q", "-B", "agents/builder-1/csv", "main");
commit(A, SIG.builder, "parse: split on commas outside quotes\n\nQuoted fields with commas were split in two. Closes the bug reported in review 2.", {
  "src/parse.ts": PARSE.replace(
    '  const parts = input.split(",");\n',
    '  // Split on commas outside quotes.\n  const parts = splitOutsideQuotes(input, ",");\n  if (parts.length === 0) return [];\n',
  ).replace(/^/, 'import { splitOutsideQuotes } from "./quotes";\n\n'),
  "src/quotes.ts": "export function splitOutsideQuotes(s: string, sep: string) {\n  return s.split(new RegExp(`${sep}(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)`));\n}\n",
}, 26);
git(A, "remote", "set-url", "origin", url("atlas", builder));
git(A, "push", "-q", "origin", "HEAD:refs/heads/agents/builder-1/csv");
git(A, "remote", "set-url", "origin", url("atlas", ada));
await clock(25);
const p3 = await api("POST", "/api/repos/atlas/pulls", { title: "Quote-aware CSV parsing", head: "agents/builder-1/csv", base: "main", body: "" }, builder.token);
await api("PATCH", `/api/repos/atlas/issues/${p3.number}`, { labels: ["bug"] }, ada.token);

// #4: Header row detection, builder-1's, closed. The clock goes back (see the note at the top).
await clock(54);
const i4 = await api("POST", "/api/repos/atlas/issues", { title: "Header row detection", body: "" }, builder.token);
await clock(30);
await api("PATCH", `/api/repos/atlas/issues/${i4.number}`, { state: "closed", state_reason: "completed" }, builder.token);

// #5: Empty input crashes parse(), ada's, bug, assigned builder-1, two comments.
await clock(26);
const i5 = await api("POST", "/api/repos/atlas/issues", { title: "Empty input crashes parse()", body: "" }, ada.token);
await api("PATCH", `/api/repos/atlas/issues/${i5.number}`, { labels: ["bug"], assignees: ["builder-1"] }, ada.token);
await clock(3);
await api("POST", `/api/repos/atlas/issues/${i5.number}/comments`, { body: "`parse(\"\")` throws on the quote split. I'll return `[]` for empty input." }, builder.token);
await clock(2);
await api("POST", `/api/repos/atlas/issues/${i5.number}/comments`, { body: "Thanks. Please add a test for whitespace-only input too." }, ada.token);

// #2's approval, then a change on main to the line #3 changes, so #3 conflicts and #2 stays clean.
await clock(3);
await api("POST", `/api/repos/atlas/pulls/${p2.number}/reviews`, { event: "APPROVE", body: "" }, reviewer.token);
git(A, "checkout", "-q", "main");
commit(A, SIG.ada, "parse: drop empty fields", {
  "src/parse.ts": PARSE.replace('input.split(",");', 'input.split(",").filter((p) => p !== "");'),
}, 2);
await clock(1.5);
git(A, "push", "-q", "origin", "main");
await api("PUT", "/api/repos/atlas/protected", { patterns: ["main"] });

// Mergeability is computed when a pull is read; read until both are known.
const want: [number, string][] = [
  [p1.number, `#1 merged`],
  [p2.number, `#2 mergeable`],
  [p3.number, `#3 conflicting`],
];
if ([p1.number, p2.number, p3.number, i4.number, i5.number].join() !== "1,2,3,4,5")
  throw new Error(`numbers: ${[p1.number, p2.number, p3.number, i4.number, i5.number].join()}`);
let got: Resp[] = [];
for (let i = 0; i < 40; i++) {
  got = await Promise.all(want.map(([n]) => api("GET", `/api/repos/atlas/pulls/${n}`)));
  if (got[1]!.mergeable !== null && got[2]!.mergeable !== null) break;
  await new Promise((ok) => setTimeout(ok, 250));
}
if (!got[0]!.merged || got[1]!.mergeable !== true || got[2]!.mergeable !== false)
  throw new Error(`pull states: ${JSON.stringify(got.map((p) => ({ n: p.number, merged: p.merged, mergeable: p.mergeable, state: p.mergeable_state })))}`);

// --- The acceptance org's people and teams (--org) -----------------------------------------------
const O = "/api/v3/orgs/acceptance";
const TEAMS: [string, string, string[]][] = [
  ["Core", "core", ["ada", "grace"]],
  ["Reviewers", "reviewers", ["grace"]],
];
let scout: { login: string } | undefined;
if (ORG && grace !== undefined && hopper !== undefined) {
  // --runners: she owns it before she registers its runner, rack (now-900h).
  await clock(RUNNERS ? 901 : 24 * 30);
  // ada: invited by a site administrator to own it (the built-in org has no owner), accepts.
  await api("PUT", `${O}/memberships/ada`, { role: "admin" });
  await api("PATCH", "/api/v3/user/memberships/orgs/acceptance", { state: "active" }, ada.token);
  await api("PATCH", O, { default_repository_permission: "read" }, ada.token);
  // grace accepts her invitation; hopper's stays pending.
  await clock(24 * 20);
  await api("PUT", `${O}/memberships/grace`, { role: "member" }, ada.token);
  await api("PATCH", "/api/v3/user/memberships/orgs/acceptance", { state: "active" }, grace.token);
  // The org's agent: its own, so it joins at once (if making it didn't already).
  await clock(24 * 10);
  scout = await api<{ login: string }>("POST", `${O}/agents`, { login: "scout" }, ada.token);
  const m = await api<{ state: string }>("PUT", `${O}/memberships/${encodeURIComponent(scout.login)}`, { role: "member" }, ada.token);
  if (m.state !== "active") throw new Error(`${scout.login}'s membership: ${JSON.stringify(m)}`);
  for (const [name, slug, members] of TEAMS) {
    const t = await api<{ slug: string }>("POST", `${O}/teams`, { name }, ada.token);
    if (t.slug !== slug) throw new Error(`team ${name}: slug ${t.slug}, not ${slug}`);
    for (const who of members) await api("PUT", `${O}/teams/${slug}/memberships/${who}`, {}, ada.token);
  }
}

// --- Runners (--runners) ------------------------------------------------------------------------
// Each played through main's runner protocol (docs/api/runners.md), as scripts/seed-runners.ts does.
// Before the Inbox, so whatever a session tells ada is marked done there with --inbox.
interface RunnerJob {
  id: string;
}
let runners: { mine: string; org: string } | undefined;
if (RUNNERS && scout !== undefined) {
  /** A runner registered at now-900h, with the fixture's two start jobs and a report at now-1h. */
  const runner = async (at: string, name: string, agent: string): Promise<string> => {
    await clock(900);
    const r = await api<{ id: string; token: string }>("POST", `${at}/runners`, { name, capacity: 4 }, ada.token);
    const R = <T>(path: string, body: unknown) => api<T>("POST", `/api/runner${path}`, body, r.token);
    const sessions = `/api/v3/users/${encodeURIComponent(agent)}/sessions`;
    const take = async () => {
      const { job } = await R<{ job: RunnerJob | null }>("/jobs/take", { wait: 0 });
      if (job === null) throw new Error(`${name}: no job to take`);
      return job;
    };
    // j1 (now-5h): a start taken twice (its first lease lapsed) that failed.
    await clock(5);
    await api("POST", sessions, { runner: r.id }, ada.token);
    await take();
    await clock(5 - 3 / 60); // past the two-minute lease
    const j1 = await take();
    await R(`/jobs/${j1.id}/ack`, { ok: false, error: "claude: not logged in on this machine" });
    // j2 (now-2h): a start that succeeded; the session runs.
    await clock(2);
    const s = await api("POST", sessions, { runner: r.id }, ada.token);
    const j2 = await take();
    await R(`/jobs/${j2.id}/ack`, { ok: true });
    // Its one report (now-1h): stored, so the pages read it with no process running.
    await clock(1);
    await R("/report", {
      sessions: [{ session: String(s.id), agent, state: "running" }],
      folders: [{ agent, bytes: 3 * 2 ** 20 }],
      disk_free: 120e9,
    });
    return r.id;
  };
  runners = {
    mine: await runner("/api/v3/user", "laptop", builder.name),
    org: await runner(O, "rack", scout.login),
  };
}

// --- CI (--ci) ---------------------------------------------------------------------------------------
// The runner's side through /internal/ci/* (docs/contributing/ci-runner.md), as scripts/seed-ci.ts
// plays it. Before the Inbox, so with --inbox what the run tells ada lands while atlas is muted.
const V3 = "/api/v3/repos/acceptance/atlas";
const WORKFLOW = ".github/workflows/ci.yml";
/** A call to the gateway's /internal/ci door, as the runner (the gateway's own secret: any dispatch). */
async function internal<T = unknown>(method: string, path: string, body?: unknown, raw?: string): Promise<T> {
  const r = await fetch(BASE + path, {
    method,
    headers: { "x-githost-secret": SECRET, ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    body: raw ?? (body !== undefined ? JSON.stringify(body) : null),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${t}`);
  return (t !== "" ? JSON.parse(t) : null) as T;
}
let ci: { run: number; queued: number; job: number; check: number } | undefined;
let ciFailed: { run: number; job: number; check: number } | undefined;
if (CI) {
  // The commit that was main's tip at now-4h: #1's squash (the last push to main came at now-1.5h).
  const sha = git(A, "rev-parse", "main~1");
  const SEC = 1 / 3600;
  await clock(4);
  const reg = await internal<{ runId: number; jobIds: Record<string, number> }>("POST", "/internal/ci/runs", {
    dispatchId: randomUUID(),
    repo: "acceptance/atlas",
    workflowPath: WORKFLOW,
    workflowName: "CI",
    sha,
    ref: "refs/heads/main",
    event: "push",
    actor: builder.name,
    title: "Parse quoted fields",
    jobs: [
      { key: "build", name: "build", needs: [] },
      { key: "test", name: "test", needs: ["build"] },
    ],
  });
  const JOBS: [string, [string, string, string][]][] = [
    ["build", [["Check out", "git checkout", "success"], ["Build", "./build.sh", "success"]]],
    ["test", [["Check out", "git checkout", "success"], ["Run tests", "npm test", "failure"]]],
  ];
  for (const [i, [key, steps]] of JOBS.entries()) {
    const id = reg.jobIds[key];
    if (id === undefined) throw new Error(`run ${reg.runId}: no job ${key}: ${JSON.stringify(reg)}`);
    const J = `/internal/ci/jobs/acceptance/atlas/${id}`;
    const shaped = steps.map(([name, , conclusion], n) => ({
      number: n + 1, name, status: "completed", conclusion, startedAt: at(4), completedAt: at(4 - 10 * SEC),
    }));
    await internal("POST", J, {
      status: "in_progress",
      startedAt: at(4),
      steps: shaped.map((s) => ({ ...s, status: "in_progress", conclusion: null, completedAt: null })),
    });
    // A short log in the runner's shape: each step's group, and the failing step's error line.
    const log = steps
      .flatMap(([, run, conclusion]) => [
        `${at(4)} ##[group]Run ${run}`,
        `${at(4)} ${run}`,
        `${at(4)} ##[endgroup]`,
        ...(conclusion === "failure" ? [`${at(4 - 10 * SEC)} ##[error]Process completed with exit code 1.`] : []),
      ])
      .map((l) => `${l}\n`)
      .join("");
    await internal("PUT", `/internal/ci/logs/acceptance/atlas/${id}`, undefined, log);
    // The last job's end is the run's last update: now-4h+90s, the fixture's updatedAt.
    if (i === JOBS.length - 1) await clock(4 - 90 * SEC);
    const failed = steps.some(([, , c]) => c === "failure");
    await internal("POST", J, { status: "completed", conclusion: failed ? "failure" : "success", completedAt: at(4 - 40 * SEC), steps: shaped });
  }
  // The fixture's check run 30: lint, an agent's own (not a job), on the same commit.
  await clock(4);
  const lint = await api("POST", `${V3}/check-runs`, {
    name: "lint", head_sha: sha, status: "completed", conclusion: "success", started_at: at(4), completed_at: at(4 - 40 * SEC),
  }, builder.token);
  const run = await api<{ status: string; conclusion: string | null }>("GET", `${V3}/actions/runs/${reg.runId}`, undefined, ada.token);
  if (run.status !== "completed" || run.conclusion !== "failure") throw new Error(`CI run ${reg.runId}: ${JSON.stringify(run)}`);
  ciFailed = { run: reg.runId, job: reg.jobIds.test!, check: lint.id };
}

// --- ada's Inbox (--inbox) ------------------------------------------------------------------------
interface Thread {
  id: string;
  reason: string;
  unread: boolean;
  updated_at: string;
  last_read_at: string | null;
  subject: { type: string; title: string; url: string };
}
const inbox = () => api<Thread[]>("GET", "/api/v3/notifications?all=true&per_page=50", undefined, ada.token);
/** A thread of ada's on `title` with `reason`, once it has settled (main settles deliveries for seconds). */
async function arrived(title: string, reason: string): Promise<Thread> {
  for (let i = 0; i < 120; i++) {
    const t = (await inbox()).find((x) => x.subject.title === title && x.reason === reason);
    if (t !== undefined) return t;
    await new Promise((ok) => setTimeout(ok, 500));
  }
  throw new Error(`ada's Inbox: no ${reason} thread on "${title}" after 60 s: ${JSON.stringify(await inbox())}`);
}
let threads: { pull: string; mention: string } | undefined;
if (INBOX && grace !== undefined) {
  // Let what the base seed set off reach ada's (muted) Inbox before she listens again.
  await new Promise((ok) => setTimeout(ok, 3000));
  await api("DELETE", SUB, undefined, ada.token);
  // 43: grace mentions ada on #5 (now-5h); ada reads it. The comment then goes, so #5 keeps 2.
  await clock(5);
  const c = await api("POST", `/api/repos/atlas/issues/${i5.number}/comments`, { body: "@ada `parse(\"\")` still throws on main. Can you confirm the expected result is `[]`?" }, grace.token);
  const t43 = await arrived("Empty input crashes parse()", "mention");
  await api("PATCH", `/api/v3/notifications/threads/${t43.id}`, undefined, ada.token);
  await api("DELETE", `/api/v3/repos/acceptance/atlas/issues/comments/${c.id}`, undefined, grace.token);
  // 41: grace requests ada's review on #3 (now-1h); it stays unread.
  await clock(1);
  await api("POST", `/api/v3/repos/acceptance/atlas/pulls/${p3.number}/requested_reviewers`, { reviewers: ["ada"] }, grace.token);
  const t41 = await arrived("Quote-aware CSV parsing", "review_requested");
  // Anything else in ada's Inbox is done: the fixture's has nothing more, read or unread.
  await new Promise((ok) => setTimeout(ok, 3000));
  for (const t of await inbox())
    if (t.id !== t41.id && t.id !== t43.id) {
      console.log(`seed-mirror: ada's Inbox: marking done ${t.reason} "${t.subject.title}"`);
      await api("DELETE", `/api/v3/notifications/threads/${t.id}`, undefined, ada.token);
    }
  threads = { pull: t41.id, mention: t43.id };
}
// --agents: web-account's /settings/agents seed: builder-1 named "Builder", and old-bot, revoked.
if (AGENTS) {
  await clock(30);
  await api("PATCH", "/api/v3/user", { name: "Builder" }, builder.token);
  await api("POST", "/api/v3/user/agents", { login: "old-bot" }, ada.token);
  await clock(20);
  await api("DELETE", "/api/v3/user/agents/old-bot", undefined, ada.token);
}
// --tokens: web-account's /settings/tokens seed. ada's own token from /api/principals stands in for
// "laptop (full)": the API mints only fine-grained ones. ci reads atlas's contents and expires six
// days from the real now (the stand-in's does too, to show the warning); old-laptop is
// revoked; builder-1 has deploy.
if (TOKENS) {
  await clock(26);
  await api("POST", "/api/v3/user/tokens", { name: "ci", permissions: { contents: "read" }, repositories: ["acceptance/atlas"], expires_at: new Date(Date.now() + 6 * 86_400_000 + 3_600_000).toISOString() }, ada.token);
  const old = await api<{ id: string | number }>("POST", "/api/v3/user/tokens", { name: "old-laptop", permissions: { contents: "write" }, repositories: "all" }, ada.token);
  await api("DELETE", `/api/v3/user/tokens/${old.id}`, undefined, ada.token);
  await api("POST", "/api/v3/users/builder-1/tokens", { name: "deploy", permissions: { contents: "write" }, repositories: ["acceptance/atlas"] }, ada.token);
}
// --watching: web-account's /settings/watching seed: atlas's src/ on main, Everything, and a watch in a
// repository that's since been deleted.
if (WATCHING) {
  await clock(25);
  const W = "/api/v3/repos/acceptance/atlas/watches";
  await api("PUT", `${W}/src`, { paths: ["src/"], ref: "main" }, ada.token);
  await api("PUT", `${W}/everything`, { paths: ["**"] }, ada.token);
  // acceptance repositories can't be deleted (403), so the gone one is ada's own.
  await api("POST", "/api/v3/user/repos", { name: "gone" }, ada.token);
  await api("PUT", "/api/v3/repos/ada/gone/watches/docs", { paths: ["docs/"] }, ada.token);
  await api("DELETE", "/api/v3/repos/ada/gone", undefined, ada.token);
}
// --collab4: web-collab/4's stand-in: main's merge queue with #2 in line (queued by ada, now-1h), and
// one open decision at the root project, decisions/release.md, from ada (now-2h), asked of no one.
if (COLLAB4) {
  await clock(2);
  git(A, "checkout", "-q", "main");
  git(A, "pull", "-q", "origin", "main");
  commit(A, SIG.ada, "decisions: ship 0.2 this week?", {
    "decisions/release.md": "---\noptions: [Ship, Wait]\nrecommend: Ship\n---\n# Ship 0.2 this week?\n\n## Ship\nRelease what's on main now.\n\n## Wait\nHold until the quoting fixes land.\n",
  }, 2);
  // main is protected by now: lift it for the push, then put it back with the merge queue on.
  await api("PUT", "/api/repos/atlas/protected", { patterns: [] });
  git(A, "push", "-q", "origin", "main");
  await api("PUT", "/api/repos/atlas/protected", { patterns: ["main"] });
  await api("PUT", "/api/v3/repos/acceptance/atlas/branches/main/protection", {
    merge_queue: {
      check_response_timeout_minutes: 60, grouping_strategy: "ALLGREEN", max_entries_to_build: 5,
      max_entries_to_merge: 5, min_entries_to_merge: 1, min_entries_to_merge_wait_minutes: 0, merge_method: "MERGE",
    },
  }, ada.token);
  await clock(1);
  await api("PUT", `/api/v3/repos/acceptance/atlas/pulls/${p2.number}/queue`, {}, ada.token);
}
await clock(null);
// --org: hopper's invitation, on the real clock: an invitation lasts 7 days (repo/access.ts
// INVITATION_TTL_MS) and lists only until then, so one dated by the fixture's clock (2026-12-09)
// would already be gone. It is no one's Inbox but hopper's.
if (ORG && hopper !== undefined) {
  const inv = await api<{ state: string }>("PUT", `${O}/memberships/hopper`, { role: "member" }, ada.token);
  if (inv.state !== "pending") throw new Error(`hopper's membership: ${JSON.stringify(inv)}`);
  const held = await api<{ login: string }[]>("GET", `${O}/invitations`, undefined, ada.token);
  if (held.map((i) => i.login).join() !== "hopper") throw new Error(`acceptance's invitations: ${JSON.stringify(held)}`);
}
// --ci: the queued run (fixture 12), on the real clock an hour back (see the note at the top): ada
// dispatches CI on main and no runner takes it.
if (CI && ciFailed !== undefined) {
  await clock((NOW - Date.now()) / HOUR + 1);
  await api("POST", `${V3}/actions/workflows/ci.yml/dispatches`, { ref: "main" }, ada.token);
  await clock(null);
  const { workflow_runs } = await api<{ workflow_runs: { id: number; event: string; waiting_for_runner: unknown }[] }>(
    "GET", `${V3}/actions/runs?status=queued`, undefined, ada.token);
  const q = workflow_runs.find((r) => r.event === "workflow_dispatch");
  if (q === undefined || q.waiting_for_runner === null)
    throw new Error(`CI: the dispatched run isn't waiting for a runner (is serve's RUNNER_URL a port nothing listens on?): ${JSON.stringify(workflow_runs)}`);
  ci = { run: ciFailed.run, queued: q.id, job: ciFailed.job, check: ciFailed.check };
}

writeFileSync(
  join(WORK, "seed.json"),
  JSON.stringify(
    {
      base: BASE,
      human: ada.name,
      token: ada.token,
      agents: [{ name: builder.name, token: builder.token }],
      logins: { builder: builder.name },
      ...(grace !== undefined
        ? { others: [grace, ...(hopper !== undefined ? [hopper] : [])].map((o) => ({ name: o.name, token: o.token })) }
        : {}),
      repos: { atlas: `${BASE}/atlas.git`, "empty-repo": `${BASE}/empty-repo.git` },
      ...(threads !== undefined ? { threads } : {}),
      ...(runners !== undefined ? { runners } : {}),
      ...(ci !== undefined ? { ci } : {}),
      ...(scout !== undefined
        ? {
            org: {
              login: "acceptance",
              agents: [scout.login],
              teams: Object.fromEntries(TEAMS.map(([, slug, members]) => [slug, members])),
            },
          }
        : {}),
    },
    null,
    2,
  ) + "\n",
);
console.log("seeded ada, builder-1, atlas: pulls #1 merged, #2 mergeable, #3 conflicting; issues #4 closed, #5 open");
if (scout !== undefined) console.log(`seeded acceptance: ada (owner), grace, ${scout.login}; hopper invited; teams core, reviewers`);
if (runners !== undefined) console.log(`seeded runners: laptop ${runners.mine} (ada's), rack ${runners.org} (acceptance's)`);
if (ci !== undefined) console.log(`seeded CI: run ${ci.run} failed (job ${ci.job}), run ${ci.queued} queued, check ${ci.check}`);

// --releases: as plat-actors' stand-in has them. v0.1 "First cut" (Latest) on the tag, with notes and one
// uploaded asset, then a v0.2 draft (its tag not made).
if (RELEASES) {
  const R = "/api/v3/repos/acceptance/atlas/releases";
  const v01 = await api<{ id: number }>("POST", R, { tag_name: "v0.1", name: "First cut", body: "The first parser: splits on commas.\n\n- `parse(line)` returns the fields." }, ada.token);
  const bytes = new TextEncoder().encode("#!/bin/sh\necho atlas\n");
  const up = await fetch(`${BASE}${R}/${v01.id}/assets?name=atlas.sh`, {
    method: "POST",
    headers: { authorization: `Bearer ${ada.token}`, "content-type": "application/octet-stream", "content-length": String(bytes.length) },
    body: bytes,
  });
  if (!up.ok) throw new Error(`asset upload -> ${up.status} ${await up.text()}`);
  await api("POST", R, { tag_name: "v0.2", name: "Quoting", body: "Quote-aware fields.", draft: true, target_commitish: "main" }, ada.token);
  console.log("seeded releases: v0.1 First cut (latest, 1 asset), v0.2 draft");
}

// --kept: a branch old-idea made from main and deleted by ada (both by push), so Branches shows its kept tip with Restore…
if (KEPT) {
  const dir = join(WORK, "kept");
  git(WORK, "clone", "-q", url("atlas", ada), dir);
  git(dir, "push", "-q", "origin", "main:refs/heads/old-idea");
  git(dir, "push", "-q", "origin", "--delete", "old-idea");
  console.log("seeded kept: old-idea deleted by ada");
}
