// What each agent did, from githost and from its own calls. node collect.ts <folder> > result.md
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
const work = resolve(process.argv[2] ?? ""), keys = join(work, ".keys"), BASE = process.argv[3] ?? "http://127.0.0.1:8843";
const arms = JSON.parse(readFileSync(join(keys, "arms.json"), "utf8")) as Record<string, string>;
const tool = (name: string, args: unknown): any => JSON.parse(execFileSync("node", [join(import.meta.dirname, "call.ts"), name, JSON.stringify(args)], { encoding: "utf8", env: { ...process.env, GH_BASE: BASE, GH_RAW: "1", GH_TOKEN_FILE: join(keys, "ines") } }));
for (const [a, arm] of Object.entries(arms)) {
  const repo = `ines/beat-${a}`;
  const path = /decisions\/[^"]*\.md/.exec(JSON.stringify(tool("list_tree", { repo, path: "decisions" })))?.[0] ?? "";
  const d = tool("decision", { repo, path });
  console.log(`\n## ${a} (${arm})\n`);
  for (const t of d.told) console.log(`- told ${t.at} ${t.login} #${t.number} by ${t.by}: ${t.why}`);
  for (const r of d.replies) console.log(`- replied ${r.at} ${r.login}: ${r.text}`);
  for (const n of [4, 5, 6]) { const p = tool("pull_request", { repo, number: n }); console.log(`- #${n} ${p.author}: ${p.commits} commits, ${p.comments} comments`); }
  const mine = join(work, a, "beat");
  console.log("\n```\n" + execFileSync("git", ["log", "--format=%h %cI %an %s", "-5", "HEAD"], { cwd: mine, encoding: "utf8" }) + "```\n\nCalls:\n\n```");
  const calls = join(keys, a + ".calls"); console.log(existsSync(calls) ? readFileSync(calls, "utf8") : "none"); console.log("```");
}
