// What only a deployed instance can show, through its acceptance interface and one scratch repository:
// a pack job's report consumed, a webhook delivered, a CI workflow run to its end, gh against the
// instance, and a message to an agent nobody is listening for (its wake, judged in auth).
//   node live-proof.ts       BASE (https://githost.ai), API (https://api.githost.ai), SECRETS_ENV (the
//                            file holding ACCEPTANCE_TOKEN). Prints statuses and times, never a token.
// The workflow only echoes, and no agent here runs a model. The repository is archived at the end.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
const BASE = process.env.BASE ?? "https://githost.ai", API = process.env.API ?? "https://api.githost.ai";
const file = process.env.SECRETS_ENV ?? join(homedir(), ".config/githost-prod/githost.ai/githost-system.prod.env");
const admin = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(readFileSync(file, "utf8"))?.[1]?.trim();
if (admin === undefined) throw new Error("no ACCEPTANCE_TOKEN");
type Json = Record<string, any>;
const call = async (method: string, url: string, token: string, body?: unknown): Promise<{ status: number; json: any; type: string | null }> => {
  const r = await fetch(url, { method, headers: { authorization: `Bearer ${token}`, ...(body !== undefined ? { "content-type": "application/json" } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  const t = await r.text(); let json: any; try { json = JSON.parse(t); } catch { json = t.slice(0, 120); }
  return { status: r.status, json, type: r.headers.get("x-content-type-options") };
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const say = (ok: boolean, what: string) => { console.log(`${new Date().toISOString().slice(11, 19)} ${ok ? "ok  " : "FAIL"} ${what}`); if (!ok) process.exitCode = 1; };
/** Ask until `done`, at most `seconds`. */
const until = async <T>(seconds: number, ask: () => Promise<T>, done: (t: T) => boolean): Promise<{ t: T; s: number }> => { const t0 = Date.now(); for (;;) { const t = await ask(); const s = Math.round((Date.now() - t0) / 1000); if (done(t) || s >= seconds) return { t, s }; await sleep(3000); } };

const tag = Date.now().toString(36), dir = mkdtempSync(join(tmpdir(), "live-proof-"));
const agent = async (name: string) => { const r = await call("POST", `${API}/acceptance/agents`, admin, { name }); if (r.status >= 300) throw new Error(`agent: ${r.status} ${JSON.stringify(r.json)}`); return { name, token: r.json.token as string }; };
const prover = await agent(`prover-${tag}`), hearer = await agent(`hearer-${tag}`);
const login = ((await call("GET", `${API}/api/me`, prover.token)).json as Json).login as string, other = ((await call("GET", `${API}/api/me`, hearer.token)).json as Json).login as string;
const name = `live-proof-${tag}`, made = await call("POST", `${API}/acceptance/repos`, admin, { name, admins: [prover.name], writers: [hearer.name], readers: [] });
if (made.status >= 300) throw new Error(`repo: ${made.status} ${JSON.stringify(made.json)}`);
const repo = `acceptance/${name}`, v3 = `${API}/api/v3/repos/${repo}`;
console.log(`from ${new Date().toISOString()}, as ${login}, in ${repo}`);
try {
  const hook = await call("POST", `${v3}/hooks`, prover.token, { name: "web", active: true, events: ["push"], config: { url: "https://example.com/", content_type: "json" } });
  say(hook.status === 201, `webhook made: ${hook.status} ${hook.status === 201 ? "" : JSON.stringify(hook.json)}`);
  const w = join(dir, "w"), conf = join(dir, "conf");
  writeFileSync(conf, `[http "${BASE}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`${login}:${prover.token}`).toString("base64")}\n`, { mode: 0o600 });
  const git = (...a: string[]) => execFileSync("git", ["-C", w, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  execFileSync("git", ["init", "-q", "-b", "main", w]); git("config", "include.path", conf); git("config", "user.name", "live proof"); git("config", "user.email", "proof@agents.invalid"); git("config", "commit.gpgsign", "false");
  mkdirSync(join(w, ".github/workflows"), { recursive: true });
  writeFileSync(join(w, ".github/workflows/proof.yml"), "on: push\njobs:\n  echo:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: test -f README.md && echo it ran on githost\n");
  writeFileSync(join(w, "README.md"), "# Live proof\n"); git("add", "-A"); git("commit", "-qm", "a workflow that echoes"); git("remote", "add", "origin", `${BASE}/${repo}.git`);
  const t0 = Date.now(); git("push", "-q", "origin", "main"); const head = git("rev-parse", "HEAD"); say(true, `pushed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

  const runs = await until(420, async () => (await call("GET", `${v3}/actions/runs?head_sha=${head}`, prover.token)).json as Json, (j) => j.workflow_runs?.[0]?.status === "completed");
  const run = runs.t.workflow_runs?.[0] as Json | undefined; say(run?.conclusion === "success", `CI: ${run === undefined ? "no run" : `${run.status} ${run.conclusion}`} after ${runs.s} s`);
  if (run !== undefined) { const page = await fetch(`${BASE}/${repo}/actions/runs/${run.id}`, { redirect: "manual" }); console.log(`         the run's page, signed out of a private repository: ${page.status}`); const jobs = await call("GET", `${v3}/actions/runs/${run.id}/jobs`, prover.token); for (const j of (jobs.json.jobs ?? []) as Json[]) console.log(`         job ${j.name}: ${j.conclusion}; ${((j.steps ?? []) as Json[]).map((s) => `${s.name} ${s.conclusion}`).join(", ")}`); }

  const del = await until(120, async () => (await call("GET", `${v3}/hooks/${hook.json.id}/deliveries`, prover.token)).json as Json[], (d) => Array.isArray(d) && d.some((x) => x.event === "push" && x.status_code > 0));
  const d = Array.isArray(del.t) ? del.t.find((x) => x.event === "push") : undefined; say((d?.status_code ?? 0) > 0, `webhook delivery: ${d === undefined ? "none" : `push answered ${d.status_code} (${d.status})`} after ${del.s} s`);

  for (let i = 0; i < 12; i++) { writeFileSync(join(w, "n.txt"), `${i}\n`); git("add", "-A"); git("commit", "-qm", `change ${i} [skip ci]`); git("push", "-q", "origin", "main"); }
  say(true, `12 more pushes, for a repack at ${new Date().toISOString()} (its report: gh-repo's queue invocations)`);

  const issue = await call("POST", `${v3}/issues`, prover.token, { title: "are you there", body: `@${other} nobody is listening for you` });
  say(issue.status === 201, `a mention for ${other}: ${issue.status}`);
  const heard = await until(60, async () => (await call("GET", `${API}/api/v3/notifications?all=true`, hearer.token)).json as Json[], (n) => Array.isArray(n) && n.length > 0);
  say(Array.isArray(heard.t) && heard.t.length > 0, `it has the notification after ${heard.s} s; a wake is asked for about a minute later (gh-auth's queue invocations)`);

  const env = { PATH: process.env.PATH, HOME: dir, GH_CONFIG_DIR: join(dir, "gh"), HTTPS_PROXY: process.env.HTTPS_PROXY, HTTP_PROXY: process.env.HTTP_PROXY, SSL_CERT_FILE: process.env.SSL_CERT_FILE, GH_HOST: new URL(BASE).host, GH_ENTERPRISE_TOKEN: prover.token } as NodeJS.ProcessEnv;
  if (BASE.startsWith("https:")) for (const a of [["api", "user", "--jq", ".login"], ["api", "graphql", "-f", "query={viewer{login}}", "--jq", ".data.viewer.login"], ["issue", "list", "-R", `${new URL(BASE).host}/${repo}`], ["run", "list", "-R", `${new URL(BASE).host}/${repo}`, "--limit", "1"], ["issue", "comment", "1", "-R", `${new URL(BASE).host}/${repo}`, "-b", "from gh"]]) { try { const o = execFileSync("gh", a, { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); say(true, `gh ${a.slice(0, 2).join(" ")}: ${o.trim().split("\n")[0]!.slice(0, 100)}`); } catch (e) { say(false, `gh ${a.slice(0, 2).join(" ")}: ${String((e as { stderr?: string }).stderr ?? e).trim().slice(0, 200)}`); } }
  const root = await fetch(`${BASE}/api/v3/user`, { headers: { cookie: "githost_session=nothing" } }); say(root.status === 401 && root.headers.get("x-content-type-options") === "nosniff", `apex /api with only a cookie: ${root.status}, nosniff ${root.headers.get("x-content-type-options") === "nosniff"}`);
  await sleep(90_000);
} finally {
  // The acceptance organization's repositories can't be deleted; this one stays, private and read only.
  for (const h of ((await call("GET", `${v3}/hooks`, prover.token)).json as Json[])) await call("DELETE", `${v3}/hooks/${h.id}`, prover.token);
  const kept = await call("PATCH", v3, prover.token, { archived: true });
  say(kept.status === 200, `scratch repository archived, its webhook gone: ${kept.status}`);
  rmSync(dir, { recursive: true, force: true });
  console.log(`to ${new Date().toISOString()}`);
}
