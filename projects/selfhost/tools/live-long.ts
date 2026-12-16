// Does a CI job outlive the runner container's inactivity timeout? One job that prints a line a
// minute for MINUTES (12).   node live-long.ts            (BASE, API, SECRETS_ENV as live-ci.ts)
// KEEP=<file> keeps the job's address and token there, mode 600; READ=<file> reads that job's result instead.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
const BASE = process.env.BASE ?? "https://githost.ai", API = process.env.API ?? "https://api.githost.ai", minutes = Number(process.env.MINUTES ?? 12);
const admin = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(readFileSync(process.env.SECRETS_ENV ?? join(homedir(), ".config/githost-prod/githost.ai/githost-system.prod.env"), "utf8"))![1]!.trim();
const call = async (method: string, url: string, token: string, body?: unknown) => { const r = await fetch(url, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? null : JSON.stringify(body) }); const text = await r.text(); let json: any; try { json = JSON.parse(text); } catch { json = undefined; } return { status: r.status, text, json }; };
const say = (s: string) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
let kept: { v3: string; token: string; at: number };
if (process.env.READ !== undefined) kept = JSON.parse(readFileSync(process.env.READ, "utf8"));
else {
  const name = `live-long-${Date.now().toString(36)}`, me = `long-${name.slice(10)}`;
  const { token } = (await call("POST", `${API}/acceptance/agents`, admin, { name: me })).json as { token: string };
  const made = await call("POST", `${API}/acceptance/repos`, admin, { name, admins: [me], writers: [], readers: [] }); if (made.status >= 300) throw new Error(`${made.status} ${made.text}`);
const dir = mkdtempSync(join(tmpdir(), "live-long-")), w = join(dir, "w"), conf = join(dir, "conf");
writeFileSync(conf, `[http "${BASE}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`acceptance-agents/${me}:${token}`).toString("base64")}\n`, { mode: 0o600 });
const git = (...a: string[]) => execFileSync("git", ["-C", w, "-c", `include.path=${conf}`, "-c", "user.name=live long", "-c", "user.email=proof@agents.invalid", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8", env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } }).trim();
mkdirSync(join(w, ".github/workflows"), { recursive: true });
writeFileSync(join(w, ".github/workflows/long.yml"), `name: long\non: push\njobs:\n  long:\n    runs-on: ubuntu-latest\n    steps:\n      - run: for i in $(seq 0 ${minutes}); do echo "minute $i, $(date -u +%T), up $(cut -d. -f1 /proc/uptime) s"; [ $i = ${minutes} ] || sleep 60; done; echo finished on its own\n`);
git("init", "-q", "-b", "main"); git("add", "-A"); git("commit", "-qm", "a long job"); git("push", "-q", `${BASE}/acceptance/${name}.git`, "main"); rmSync(dir, { recursive: true });
  kept = { v3: `${API}/api/v3/repos/acceptance/${name}`, token, at: Date.now() };
  if (process.env.KEEP !== undefined) writeFileSync(process.env.KEEP, JSON.stringify(kept), { mode: 0o600 });
  say(`pushed to acceptance/${name}`);
}
const { v3, token, at: t0 } = kept;
let last = "", run: any;
while (Date.now() - t0 < (minutes + 12) * 60_000) {
  run = (await call("GET", `${v3}/actions/runs`, token)).json?.workflow_runs?.[0];
  const now = `${run?.status ?? "no run"} ${run?.conclusion ?? ""}`; if (now !== last) { say(`${now}, ${Math.round((Date.now() - t0) / 1000)} s after the push`); last = now; }
  if (run?.status === "completed" || process.env.READ !== undefined) break;
  await new Promise((r) => setTimeout(r, 10_000));
}
for (const j of (await call("GET", `${v3}/actions/runs/${run?.id}/jobs`, token)).json?.jobs ?? []) { say(`${j.name}: ${j.status} ${j.conclusion}, ${j.started_at} to ${j.completed_at}`); console.log((await call("GET", `${v3}/actions/jobs/${j.id}/logs`, token)).text.split("\n").filter((l: string) => !l.includes("seq 0")).slice(-25).join("\n")); }
