// Use the upgraded instance: what was there is still there, and new work flows.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, work, scratch] = process.argv.slice(2) as [string, string, string];
const seed = JSON.parse(readFileSync(join(work, "seed.json"), "utf8")) as { human: string; token: string };
const me = seed.human;
async function api(method: string, path: string, body?: unknown): Promise<{ status: number; json: any }> {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${seed.token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const t = await r.text();
  return { status: r.status, json: t === "" ? null : JSON.parse(t) };
}
async function until(what: string, f: () => Promise<boolean>): Promise<void> {
  const t0 = performance.now();
  while (performance.now() - t0 < 30_000) {
    if (await f()) return console.log(`ok   ${what} ${((performance.now() - t0) / 1000).toFixed(2)} s`);
    await new Promise((r) => setTimeout(r, 100));
  }
  console.log(`FAIL ${what}: not in 30 s`);
  process.exitCode = 1;
}
const repos = (await api("GET", "/api/v3/user/repos?per_page=100")).json as { full_name: string; default_branch: string; clone_url: string }[];
console.log("repos", repos.map((r) => r.full_name).join(" "));
for (const r of repos) {
  const [c, i, e] = await Promise.all(["commits?per_page=1", "issues?state=all&per_page=1", "events"].map((p) => api("GET", `/api/v3/repos/${r.full_name}/${p}`)));
  console.log("read", r.full_name, c!.status, i!.status, e!.status);
}
await api("GET", "/api/v3/notifications");
const repo = repos.find((r) => r.full_name.endsWith("/orbit")) ?? repos[0]!;
const dir = mkdtempSync(join(scratch, "use-"));
const git = (...a: string[]): string => execFileSync("git", ["-c", "user.name=ines", "-c", "user.email=ines@example.invalid", ...a], { cwd: dir, encoding: "utf8" }).trim();
git("clone", "-q", `${base}/${repo.full_name}.git`.replace("://", `://${me}:${encodeURIComponent(seed.token)}@`), ".");
const branch = `upgrade-${Date.now().toString(36)}`;
git("checkout", "-q", "-b", branch);
writeFileSync(join(dir, "UPGRADE.md"), "after the upgrade\n");
git("add", "."); git("commit", "-qm", "after the upgrade");
const before = git("rev-parse", "HEAD~1");
git("push", "-q", "origin", `${before}:refs/heads/${branch}`);
git("push", "-q", "origin", branch);
const sha = git("rev-parse", "HEAD");
await until("a push to a repository from before shows in its events", async () => ((await api("GET", `/api/v3/repos/${repo.full_name}/events`)).json as any[]).some((e) => e.payload?.head === sha));
const issue = await api("POST", `/api/v3/repos/${repo.full_name}/issues`, { title: "after the upgrade", body: "still here" });
console.log("issue", issue.status);
console.log("comment", (await api("POST", `/api/v3/repos/${repo.full_name}/issues/${issue.json.number}/comments`, { body: "and a comment" })).status);
await until("the issue shows in the repository's events", async () => ((await api("GET", `/api/v3/repos/${repo.full_name}/events`)).json as any[]).some((e) => e.type === "IssuesEvent" && e.payload?.issue?.number === issue.json.number));
