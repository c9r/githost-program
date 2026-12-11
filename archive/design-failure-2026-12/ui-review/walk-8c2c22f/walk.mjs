// Lead's milestone 2+3 walkthrough against a running githost (BASE, ACCEPTANCE_TOKEN, SHOTS, WORK).
// Agent opens an issue and a PR; a required CI check fails, then passes; a person signs in, approves and merges in the UI.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
const { BASE, ACCEPTANCE_TOKEN: ADMIN, SHOTS, WORK } = process.env;
mkdirSync(SHOTS, { recursive: true }); rmSync(WORK, { recursive: true, force: true }); mkdirSync(WORK, { recursive: true });
const log = (...a) => console.log("[walk]", ...a);
async function call(method, path, body, token = ADMIN, basic) {
  const headers = { "content-type": "application/json", authorization: basic ? "Basic " + Buffer.from(basic).toString("base64") : `Bearer ${token}` };
  const r = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {}
  return { status: r.status, json: j, text: t };
}
async function ok(method, path, body, token) { const r = await call(method, path, body, token); if (r.status >= 300) throw new Error(`${method} ${path} -> ${r.status} ${r.text}`); return r.json; }
const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", HOME: WORK };
const git = (cwd, ...a) => execFileSync("git", a, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const ident = (n) => ["-c", `user.name=${n}`, "-c", `user.email=${n}@agents.example`];

const builder = await ok("POST", "/acceptance/agents", { name: "builder-7" });
const reviewer = await ok("POST", "/acceptance/agents", { name: "reviewer-sam" });
const { url } = await ok("POST", "/acceptance/repos", { name: "atlas", writers: ["builder-7"], readers: ["reviewer-sam"] });
const rhea = await ok("POST", "/api/principals", { name: "rhea", kind: "human", admin: true });
log("repo", url);
const authUrl = (who) => url.replace("://", `://${who.name}:${who.token}@`);
const W = join(WORK, "atlas"); mkdirSync(W);
git(W, "init", "-q", "-b", "main");
const write = (files) => { for (const [p, c] of Object.entries(files)) { mkdirSync(join(W, p, ".."), { recursive: true }); writeFileSync(join(W, p), c); } };
write({
  "README.md": "# atlas\n\nGeocoding for routing agents.\n",
  "src/geocode.ts": "export function key(q: string): string {\n  return q.trim().toLowerCase();\n}\n",
  ".github/workflows/gate.yml": ["name: Gate", "on:", "  pull_request:", "    branches: [main]", "jobs:", "  gate:", "    runs-on: ubuntu-latest", "    steps:", "      - uses: actions/checkout@v4", "      - run: test ! -f broken", ""].join("\n"),
});
git(W, "add", "-A"); git(W, ...ident("builder-7"), "commit", "-qm", "Scaffold atlas with a CI gate");
git(W, "push", "-q", authUrl(builder), "main");
const A = "/api/v3/repos/acceptance/atlas";
log("protect", (await call("PUT", `${A}/branches/main/protection`, { required_status_checks: { strict: false, contexts: ["gate"] }, required_pull_request_reviews: { required_approving_review_count: 1 }, enforce_admins: true, restrictions: null })).status);
const issue = await ok("POST", `${A}/issues`, { title: "Queries with diacritics return 404", body: "`?q=Zürich` returns 404 while `?q=Zurich` finds the place." }, builder.token);
log("issue", issue.number);
git(W, "checkout", "-q", "-b", "fix/diacritics");
write({ "src/geocode.ts": "export function key(q: string): string {\n  return q.trim().normalize(\"NFKD\").replace(/\\p{M}/gu, \"\").toLowerCase();\n}\n", broken: "left over\n" });
git(W, "add", "-A"); git(W, ...ident("builder-7"), "commit", "-qm", "Fold diacritics in lookup keys");
git(W, "push", "-q", authUrl(builder), "fix/diacritics");
const pr = await ok("POST", `${A}/pulls`, { title: "Match queries without diacritics", head: "fix/diacritics", base: "main", body: `Fixes #${issue.number}. Folds marks before lookup.` }, builder.token);
log("pr", pr.number);
const settled = async (sha) => {
  for (const t0 = Date.now(); Date.now() - t0 < 300_000; await new Promise((r) => setTimeout(r, 1000))) {
    const run = (await ok("GET", `${A}/actions/runs?event=pull_request&head_sha=${sha}`, undefined, reviewer.token)).workflow_runs.find((r) => r.name === "Gate");
    if (run?.status === "completed") return run;
  }
  throw new Error("gate never completed on " + sha);
};
log("run1", (await settled(git(W, "rev-parse", "HEAD"))).conclusion);
let p = await ok("GET", `${A}/pulls/${pr.number}`, undefined, builder.token);
log("blocked?", p.mergeable_state, JSON.stringify(p.merge_blockers));

// The browser: rhea signs in and looks.
const { chromium } = await import("playwright-core");
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
const page = await ctx.newPage();
const shot = async (name) => { await page.screenshot({ path: join(SHOTS, name + ".png"), fullPage: true }); log("shot", name); };
await page.goto(BASE + "/signin"); await page.fill("#name", "rhea"); await page.fill("#token", rhea.token);
await Promise.all([page.waitForLoadState("load"), page.click("button[type=submit]")]);
await page.goto(BASE + "/"); await shot("01-needs-you");
await page.goto(BASE + `/r/atlas/pull/${pr.number}`); await shot("02-pr-blocked");
await page.goto(BASE + `/r/atlas/issues/${issue.number}`); await shot("03-issue");

// The fix, by the agent.
git(W, "rm", "-q", "broken"); git(W, ...ident("builder-7"), "commit", "-qm", "Remove the leftover file");
git(W, "push", "-q", authUrl(builder), "fix/diacritics");
log("run2", (await settled(git(W, "rev-parse", "HEAD"))).conclusion);
p = await ok("GET", `${A}/pulls/${pr.number}`, undefined, builder.token);
log("after fix", p.mergeable_state, JSON.stringify(p.merge_blockers));
await page.goto(BASE + `/r/atlas/pull/${pr.number}`); await shot("04-pr-needs-review");

// rhea approves and merges in the UI.
await page.fill("textarea[name=body]", "Looks right. Keep the original name for display.");
await page.check("input[name=event][value=APPROVE]");
await Promise.all([page.waitForLoadState("load"), page.click("text=Submit review")]);
await page.goto(BASE + `/r/atlas/pull/${pr.number}`); await shot("05-pr-approved");
const mergeBtn = page.locator("button:has-text('Merge into main')");
log("merge button", await mergeBtn.count());
if (await mergeBtn.count()) { await Promise.all([page.waitForLoadState("load"), mergeBtn.first().click()]); }
await page.goto(BASE + `/r/atlas/pull/${pr.number}`); await shot("06-pr-merged");
await page.goto(BASE + `/r/atlas/issues/${issue.number}`); await shot("07-issue-after");
await page.goto(BASE + `/r/atlas/actions`); await shot("08-actions");
await ctx.close(); await browser.close();

p = await ok("GET", `${A}/pulls/${pr.number}`, undefined, builder.token);
const is = await ok("GET", `${A}/issues/${issue.number}`, undefined, builder.token);
log("final pr", p.state, p.merged, "issue", is.state);
log("log", JSON.stringify(await ok("GET", "/acceptance/repos/atlas/log")));
log("outsider read", (await call("GET", `${A}/pulls/${pr.number}`, undefined, "nope")).status);
log("reader merge", (await call("PUT", `${A}/pulls/${pr.number}/merge`, {}, reviewer.token)).status);
