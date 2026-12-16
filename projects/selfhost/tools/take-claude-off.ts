// Take the owner's Claude token off one of the program's githosts, at once, and check that it's gone.
//   node <program>/projects/selfhost/tools/take-claude-off.ts [run-engine] [CLAUDE_TOKEN]    from githost's apps/auth (it has cf)
// Needs the cf sign-in, so only a session that has it can run this. The next call to Claude is then refused.
import { spawnSync } from "node:child_process";
const worker = process.argv[2] ?? "run-engine", name = process.argv[3] ?? "CLAUDE_TOKEN";
const env = { ...process.env, NODE_USE_ENV_PROXY: "1", CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID ?? "" };
const cf = (...a: string[]) => { const r = spawnSync("npx", ["cf", "workers", ...a, "--worker", worker, "--profile", "githost"], { encoding: "utf8", env, maxBuffer: 1 << 26 }); return { ok: r.status === 0, out: `${r.stdout}${r.stderr}`, json: r.stdout }; };
if (env.CLOUDFLARE_ACCOUNT_ID === "") { console.error("set CLOUDFLARE_ACCOUNT_ID first"); process.exit(2); }
for (let i = 0; i < 3; i++) { const d = cf("secrets", "delete", name, "--force"); console.log(`${new Date().toISOString().slice(11, 19)} delete ${name} on ${worker}: ${d.ok ? "done" : d.out.trim().slice(0, 200)}`); if (d.ok) break; }
const list = cf("secrets", "list");
const there = [...list.json.matchAll(/"name":\s*"([^"]+)"/g)].map((m) => m[1]);
console.log(!list.ok || there.length === 0 ? `can't tell: ${list.out.trim().slice(0, 200)}` : there.includes(name) ? `STILL THERE: ${there.join(", ")}` : `gone. Left: ${there.join(", ")}`);
process.exitCode = list.ok && there.length > 0 && !there.includes(name) ? 0 : 1;
