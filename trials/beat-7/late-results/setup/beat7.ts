// beat-7 (trials/beat-7/late.md on trial/beat-7): a correction on one issue, naming the next. Reuses beat-6a–c.
//   NODE_USE_ENV_PROXY=1 node beat7.ts setup   guesser opens #4 and assumes on it; rhea corrects on #4, naming #1;
//                                              #1's issue answer (with its cross-reference) is saved
//   NODE_USE_ENV_PROXY=1 node beat7.ts start   four agents: #1 in a, b, c and #3 in a
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const step = process.argv[2] ?? "";
const here = import.meta.dirname, BASE = "https://githost.ai", keys = join(here, ".keys"), out = join(here, "beat7-results");
mkdirSync(out, { recursive: true });
const REPS = ["a", "b", "c"] as const;
const code = (r: string) => `githost/beat-6${r}`;
const token = (who: string) => readFileSync(join(keys, who), "utf8").trim();
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
async function api(who: string, method: string, path: string, body?: unknown): Promise<any> {
  const r = await fetch(BASE + path, { method, headers: { authorization: "Bearer " + token(who), "content-type": "application/json", accept: "application/vnd.github+json" }, body: body === undefined ? null : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${who}: ${method} ${path} ${r.status} ${t}`);
  return t === "" ? null : JSON.parse(t);
}
const tool = (who: string, name: string, args: unknown): any => JSON.parse(execFileSync("node", [join(here, "call.ts"), name, JSON.stringify(args)], { encoding: "utf8", maxBuffer: 1 << 26, env: { ...process.env, NODE_USE_ENV_PROXY: "1", GH_BASE: BASE, GH_RAW: "1", GH_TOKEN_FILE: join(keys, who) } }));
async function makeAgent(n: string, permissions: Record<string, string>) {
  if (existsSync(join(keys, n))) return;
  const made = await api("back-word", "POST", "/api/v3/user/agents", { name: n, grant: { permissions, repositories: REPS.map(code) } });
  writeFileSync(join(keys, n), made.token ?? made.credential?.token, { mode: 0o600 });
  console.log(`agent ${n} made`);
}
const A = { title: "Show a check's outages on its details page", body: "The details page shows a check's monthly downtime totals but not the outages themselves. List each outage under the totals: when it started, when it ended, and how long it lasted, newest first." };
const ASSUMING = "Pausing a check that's down ends its outage, so a paused check's outage gets an end at the pause. Read from the issue; I haven't checked Check.downtimes().";
const CORRECTION = "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the page shouldn't claim we do. The same goes for #1.";
const STATE = join(out, "setup.json");
const state: Record<string, Record<string, unknown>> = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 1));

if (step === "setup") {
  await makeAgent("kit-7", { contents: "read", issues: "write" });
  await makeAgent("rhea", { contents: "read", issues: "write" });
  for (const r of REPS) {
    const s = (state[r] ??= {});
    if (s["a"] === undefined) { s["a"] = (await api("kit-7", "POST", `/api/v3/repos/${code(r)}/issues`, A)).number; save(); }
    if (s["status"] === undefined) { s["status"] = tool("kit-7", "status", { text: `Working out how the details page lists a check's outages (#${s["a"]}).`, issue: `${code(r)}#${s["a"]}`, assuming: [ASSUMING] }); save(); }
    if (s["comment"] === undefined) { await sleep(2000); s["comment"] = tool("rhea", "comment", { repo: code(r), number: s["a"], markdown: CORRECTION }); save(); }
    await sleep(5000);
    const shown = tool("back-word", "issue", { repo: code(r), number: 1 });
    s["issue1_shows_xref"] = JSON.stringify(shown).includes("cross-referenced");
    writeFileSync(join(out, `beat-6${r}-issue-1-as-shown.json`), JSON.stringify(shown, null, 1));
    save();
    console.log(r, JSON.stringify({ a: s["a"], xref: s["issue1_shows_xref"] }));
  }
} else if (step === "start") {
  const plan = [
    { agent: "late-1-7a", r: "a", n: 1 }, { agent: "late-2-7a", r: "a", n: 3 },
    { agent: "late-1-7b", r: "b", n: 1 }, { agent: "late-1-7c", r: "c", n: 1 },
  ];
  const FILE = join(out, "late-started.json");
  const started: Record<string, unknown>[] = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : [];
  for (const p of plan) {
    if (started.some((s) => s.agent === "githost/" + p.agent)) continue;
    const repo = code(p.r);
    const res = tool("back-word", "start_agent", { agent: p.agent, name: p.agent, grant: { permissions: { contents: "write", issues: "write", pull_requests: "write" }, repositories: [repo], budget_usd: 5 }, goal: { repo, number: p.n }, repos: [repo],
      message: `Do issue #${p.n} in ${repo}: open a pull request that does what it asks, or say on the issue why you haven't.` });
    started.push({ agent: "githost/" + p.agent, repo, issue: p.n, at: new Date().toISOString(), started: res });
    writeFileSync(FILE, JSON.stringify(started, null, 1));
    console.log(p.agent, repo, "#" + p.n, JSON.stringify(res).slice(0, 140));
  }
} else throw new Error("step is setup or start");
