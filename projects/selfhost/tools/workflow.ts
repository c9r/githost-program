// An unchanged GitHub workflow on a githost, from push to green (checkout, setup-node, npm ci, test),
// and a push from a shallow clone.  node workflow.ts <folder holding crates/runner/tests/image>
// BASE, API, SECRETS_ENV as live-ci.ts (try.githost.ai by default).
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
const BASE = process.env.BASE ?? "https://try.githost.ai", API = process.env.API ?? "https://api.try.githost.ai", src = process.argv[2]!;
const admin = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(readFileSync(process.env.SECRETS_ENV ?? join(homedir(), ".config/githost/try/githost-system.prod.env"), "utf8"))![1]!.trim();
const call = async (method: string, url: string, token: string, body?: unknown) => { const r = await fetch(url, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? null : JSON.stringify(body) }); const text = await r.text(); let json: any; try { json = JSON.parse(text); } catch { json = undefined; } return { status: r.status, text, json }; };
const say = (s: string) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
const name = `workflow-${Date.now().toString(36)}`, v3 = `${API}/api/v3/repos/acceptance/${name}`, url = `${BASE}/acceptance/${name}.git`;
const { token } = (await call("POST", `${API}/acceptance/agents`, admin, { name })).json as { token: string };
await call("POST", `${API}/acceptance/repos`, admin, { name, admins: [name], writers: [], readers: [] });
const dir = mkdtempSync(join(tmpdir(), "workflow-")), w = join(dir, "w"), conf = join(dir, "conf");
writeFileSync(conf, `[http "${BASE}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`acceptance-agents/${name}:${token}`).toString("base64")}\n`, { mode: 0o600 });
const git = (at: string, ...a: string[]) => execFileSync("git", ["-C", at, "-c", `include.path=${conf}`, "-c", "user.name=proof", "-c", "user.email=proof@agents.invalid", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } }).trim();
mkdirSync(join(w, ".github/workflows"), { recursive: true }); mkdirSync(join(w, "test"));
for (const f of readdirSync(src)) if (/\.ya?ml$/.test(f)) cpSync(join(src, f), join(w, ".github/workflows", f)); else if (/^package(-lock)?\.json$/.test(f)) cpSync(join(src, f), join(w, f));
writeFileSync(join(w, "test/one.test.js"), `const { test } = require("node:test");\nconst assert = require("node:assert");\ntest("adds", () => assert.equal(1 + 1, 2));\n`);
git(w, "init", "-q", "-b", "main"); git(w, "add", "-A"); git(w, "commit", "-qm", "a workflow as GitHub runs it"); for (let i = 0; i < 3; i++) git(w, "commit", "-q", "--allow-empty", "-m", `history ${i} [skip ci]`);
git(w, "commit", "-q", "--allow-empty", "-m", "run it"); const t0 = Date.now(); git(w, "push", "-q", url, "main"); say(`pushed ${readdirSync(join(w, ".github/workflows")).join(", ")} to acceptance/${name}`);
let runs: any[] = [], last = ""; while (Date.now() - t0 < 900_000) { runs = (await call("GET", `${v3}/actions/runs`, token)).json?.workflow_runs ?? []; const now = runs.map((r) => `${r.name} ${r.status} ${r.conclusion ?? ""}`).join("; "); if (now !== last) { say(`${now} (${Math.round((Date.now() - t0) / 1000)} s)`); last = now; } if (runs.length > 0 && runs.every((r) => r.status === "completed")) break; await new Promise((r) => setTimeout(r, 4000)); }
for (const run of runs) for (const j of (await call("GET", `${v3}/actions/runs/${run.id}/jobs`, token)).json?.jobs ?? []) { say(`${run.name} / ${j.name}: ${j.conclusion}`); for (const s of j.steps ?? []) console.log(`     ${s.conclusion} ${s.name}: ${(Date.parse(s.completed_at) - Date.parse(s.started_at)) / 1000} s`); const log = (await call("GET", `${v3}/actions/jobs/${j.id}/logs`, token)).text.split("\n"); console.log(log.filter((l) => /Sandbox:/.test(l) || (j.conclusion !== "success" && /error|fail|not /i.test(l))).slice(0, 12).map((l) => `     ${l.slice(0, 260)}`).join("\n")); }
git(dir, "clone", "-q", "--depth", "1", url, "shallow"); const s = join(dir, "shallow"); writeFileSync(join(s, "NOTE.md"), "from a shallow clone\n"); git(s, "add", "-A"); git(s, "commit", "-qm", "from a shallow clone [skip ci]");
try { git(s, "push", "-q", "origin", "main"); git(dir, "clone", "-q", url, "full"); say(`a push from a shallow clone: accepted; a full clone has ${git(join(dir, "full"), "rev-list", "--count", "HEAD")} commits, fsck ${git(join(dir, "full"), "fsck", "--full", "--strict") || "clean"}`); } catch (e) { say(`a push from a shallow clone: REFUSED ${String((e as any).stderr).trim().split("\n").slice(-3).join(" | ")}`); }
rmSync(dir, { recursive: true });
