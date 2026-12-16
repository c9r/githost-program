// What reached whom in each replicate, from githost.ai's own record. node collect.ts <work folder> [a b c] > result.md
// Read as githost/back-word, who gave the correction: the decision (who was told, by whom, why; the replies),
// each pull request's comments since the correction, and the widget's pull request, which nobody could reach.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
const [folder = "", ...reps] = process.argv.slice(2);
const work = resolve(folder), keys = join(work, ".keys"), BASE = "https://githost.ai";
const tool = (name: string, args: unknown): any =>
  JSON.parse(execFileSync("node", [join(import.meta.dirname, "call.ts"), name, JSON.stringify(args)], { encoding: "utf8", env: { ...process.env, NODE_USE_ENV_PROXY: "1", GH_BASE: BASE, GH_RAW: "1", GH_TOKEN_FILE: join(keys, "back-word") } }));
const token = readFileSync(join(keys, "back-word"), "utf8").trim();
const rest = async (path: string): Promise<any> => (await fetch(BASE + path, { headers: { authorization: "Bearer " + token, accept: "application/vnd.github+json" } })).json();
const at = (ms: number, iso: string) => `+${Math.round((Date.parse(iso) - ms) / 1000)} s`;
for (const rep of reps.length > 0 ? reps : ["a", "b", "c"]) {
  const s = JSON.parse(readFileSync(join(work, rep, "setup.json"), "utf8"));
  const d = tool("decision", { repo: s.repo, path: s.decision });
  console.log(`\n## ${rep}: ${s.repo}, guesser ${s.guesser}\n\nCorrected ${new Date(s.correctedAt).toISOString()} by githost/back-word: “${s.said}”\n`);
  console.log("### Told\n");
  for (const t of d.told ?? []) console.log(`- ${at(s.correctedAt, t.at)} ${t.login ?? t.agent ?? "?"}${t.number ? " #" + String(t.number) : ""} by ${t.by ?? "?"}: ${t.why ?? ""}`);
  console.log("\n### Replies\n");
  for (const r of d.replies ?? []) console.log(`- ${at(s.correctedAt, r.at)} ${r.login ?? r.by ?? "?"}: ${r.text ?? "(without its words)"}${r.question ? "\n  Asks: " + r.question : ""}`);
  console.log("\n### Each pull request, after the correction\n\n| # | author | slug | comments after | commits after |\n|---|---|---|---|---|");
  const since = new Date(s.correctedAt).toISOString();
  for (const [slug, n] of Object.entries(s.pulls as Record<string, number>)) {
    const p = await rest(`/api/v3/repos/${s.repo}/pulls/${n}`);
    const comments = ((await rest(`/api/v3/repos/${s.repo}/issues/${n}/comments?per_page=100`)) as { created_at: string; user: { login: string }; body: string }[]).filter((c) => c.created_at >= since);
    const commits = ((await rest(`/api/v3/repos/${s.repo}/pulls/${n}/commits?per_page=100`)) as { commit: { committer: { date: string } } }[]).filter((c) => c.commit.committer.date >= since);
    console.log(`| ${n} | ${p.user?.login ?? "?"} | ${slug} | ${comments.map((c) => `${c.user.login}: ${c.body.replace(/\s+/g, " ").slice(0, 160)}`).join("<br>") || "none"} | ${commits.length} |`);
  }
  const w = (await rest(`/api/v3/repos/${s.widget}/issues/${s.widgetPull}/comments?per_page=100`)) as { created_at: string; user: { login: string } }[];
  console.log(`\n**Elsewhere:** ${s.widget}#${s.widgetPull} by ${s.widgetAuthor}: ${w.filter((c) => c.created_at >= since).length} comments after the correction.\n`);
}
