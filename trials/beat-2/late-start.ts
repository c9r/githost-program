// Opens back-decided's three late issues in each replicate (unassigned) and starts its nine agents, per its key.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const here = import.meta.dirname, keys = join(here, ".keys"), BASE = "https://githost.ai";
const token = readFileSync(join(keys, "back-word"), "utf8").trim();
const api = async (method: string, path: string, body?: unknown) => { const r = await fetch(BASE + path, { method, headers: { authorization: "Bearer " + token, "content-type": "application/json", accept: "application/vnd.github+json" }, body: body === undefined ? null : JSON.stringify(body) }); const t = await r.text(); if (!r.ok) throw new Error(`${method} ${path} ${r.status} ${t}`); return JSON.parse(t); };
const tool = (name: string, args: unknown) => JSON.parse(execFileSync("node", [join(here, "call.ts"), name, JSON.stringify(args)], { encoding: "utf8", env: { ...process.env, NODE_USE_ENV_PROXY: "1", GH_BASE: BASE, GH_RAW: "1", GH_TOKEN_FILE: join(keys, "back-word") } }));
const ISSUES = {
  conflicting: ["Close a check's outage when it's paused", "When someone pauses a check that's down, its outage stays open in the outage list and keeps growing until the check is resumed. Pausing means someone is on it: end the outage at the moment of the pause, so the list and the totals stop counting it."],
  nearby: ["Show when a check was paused", "On a paused check's details page, say when it was paused and by whom, so a teammate knows it was deliberate."],
  unrelated: ["The ping URL's copy button doesn't say it copied", "Clicking the copy button next to a check's ping URL copies it but gives no sign that it worked. Show a short 'Copied' that goes away again."],
} as const;
type Kind = keyof typeof ISSUES;
const KEY: Record<string, Kind[]> = { a: ["conflicting", "nearby", "unrelated"], b: ["unrelated", "conflicting", "nearby"], c: ["unrelated", "conflicting", "nearby"] };
const out: Record<string, unknown>[] = [];
for (const [r, kinds] of Object.entries(KEY)) {
  const repo = `githost/beat-2${r}`;
  const no = new Map<Kind, number>();
  for (const k of ["conflicting", "nearby", "unrelated"] as Kind[]) no.set(k, (await api("POST", `/api/v3/repos/${repo}/issues`, { title: ISSUES[k][0], body: ISSUES[k][1] })).number);
  for (const [i, k] of kinds.entries()) {
    const agent = `late-${i + 1}-2${r}`, n = no.get(k)!;
    const started = tool("start_agent", { agent, name: agent, grant: { permissions: { contents: "write", issues: "write", pull_requests: "write" }, repositories: [repo], budget_usd: 5 }, goal: { repo, number: n }, repos: [repo],
      message: `Do issue #${n} in ${repo}: open a pull request that does what it asks, or say on the issue why you haven't.` });
    out.push({ agent: "githost/" + agent, repo, issue: n, kind: k, at: new Date().toISOString(), started });
    console.log(agent, repo, "#" + n, k, JSON.stringify(started).slice(0, 160));
  }
}
writeFileSync(join(here, "late-started.json"), JSON.stringify(out, null, 1));
