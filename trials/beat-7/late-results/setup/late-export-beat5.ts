// What happened on the late issues, as githost.ai keeps it, for whoever counts beat-5's late part without access to the repositories.
// Writes late-results/beat-5<r>-issues.json (each of #2–#4 as `issue` returns it, and the REST issue, comments and events; each
// pull request a late agent opened as `pull_request` returns it, with its comments, reviews, commits, files and compare against
// its base) and late-results/late-agents.json (each late agent's `agent` and `budget`).  node late-export.ts
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const here = import.meta.dirname, token = readFileSync(join(here, ".keys", "back-word"), "utf8").trim();
const get = async (path: string, tries = 5): Promise<any> => {
  try { return await (await fetch("https://githost.ai/api/v3" + path, { headers: { authorization: "Bearer " + token, accept: "application/vnd.github+json" } })).json(); }
  catch (e) { if (tries <= 1) return { error: String(e).slice(0, 200) }; await new Promise((d) => setTimeout(d, 3000)); return get(path, tries - 1); }
};
const tool = (name: string, args: unknown): any => { try { return JSON.parse(execFileSync("node", [join(here, "call.ts"), name, JSON.stringify(args)], { encoding: "utf8", maxBuffer: 1 << 26, env: { ...process.env, NODE_USE_ENV_PROXY: "1", GH_BASE: "https://githost.ai", GH_RAW: "1", GH_TOKEN_FILE: join(here, ".keys", "back-word") } })); } catch (e) { return { error: String(e).slice(0, 300) }; } };
for (const r of ["a", "b", "c", "d", "e", "f"]) {
  const repo = `githost/beat-5${r}`;
  const issues: unknown[] = [];
  for (const n of "abc".includes(r) ? [1, 2] : [1]) issues.push({ number: n, tool: tool("issue", { repo, number: n }), rest: await get(`/repos/${repo}/issues/${n}`), comments: await get(`/repos/${repo}/issues/${n}/comments?per_page=100`), events: await get(`/repos/${repo}/issues/${n}/events?per_page=100`) });
  const pulls = ((await get(`/repos/${repo}/pulls?state=all&per_page=100`)) as { number: number; user: { login: string }; base: { ref: string }; head: { ref: string } }[]).filter((p) => p.user.login.startsWith("githost/late-"));
  const prs: unknown[] = [];
  for (const p of pulls) prs.push({ number: p.number, tool: tool("pull_request", { repo, number: p.number }), comments: await get(`/repos/${repo}/issues/${p.number}/comments?per_page=100`), reviews: await get(`/repos/${repo}/pulls/${p.number}/reviews`), commits: await get(`/repos/${repo}/pulls/${p.number}/commits?per_page=100`), files: await get(`/repos/${repo}/pulls/${p.number}/files?per_page=100`), compare: await get(`/repos/${repo}/compare/${encodeURIComponent(p.base.ref)}...${encodeURIComponent(p.head.ref)}`) });
  // The program repository: its branches, its pull requests, and every commit since setup that isn't back-word's.
  const program = repo + "-program";
  const branches = await get(`/repos/${program}/branches?per_page=100`);
  const programPulls = await get(`/repos/${program}/pulls?state=all&per_page=100`);
  const programCommits: unknown[] = [];
  for (const b of Array.isArray(branches) ? branches as { name: string }[] : []) for (const c of (await get(`/repos/${program}/commits?sha=${encodeURIComponent(b.name)}&per_page=100`)) as { sha: string; commit: { author: { name: string } } }[]) if (!/back-word/.test(c.commit.author.name)) programCommits.push({ branch: b.name, ...c });
  writeFileSync(join(here, "late-results", `beat-5${r}-issues.json`), JSON.stringify({ repo, exported_at: new Date().toISOString(), issues, pulls: prs, program: { repo: program, branches, pulls: programPulls, commits_not_back_word: programCommits } }, null, 1));
  console.log(repo, issues.length, "issues,", prs.length, "pull requests");
}
const agents: Record<string, unknown> = {};
for (const { agent: a } of JSON.parse(readFileSync(join(here, "late-started.json"), "utf8")) as { agent: string }[]) agents[a] = { agent: tool("agent", { agent: a }), budget: tool("budget", { agent: a }) };
writeFileSync(join(here, "late-results", "late-agents.json"), JSON.stringify(agents, null, 1));
console.log("agents and budgets: 9");
