// GET githost.ai's REST API as this session (git's credential helper; the token is never printed).
//   node api.ts <path> [...]
import { execFileSync } from "node:child_process";
const out = execFileSync("git", ["-C", process.env.GITHOST_CLONE ?? ".", "credential", "fill"], { input: "protocol=https\nhost=githost.ai\n\n", encoding: "utf8" });
const pass = /^password=(.*)$/m.exec(out)?.[1];
if (pass === undefined) throw new Error("no credential");
for (const p of process.argv.slice(2)) {
  const t0 = performance.now();
  const r = await fetch("https://githost.ai" + p, { headers: { authorization: `Bearer ${pass}`, accept: "application/vnd.github+json" } });
  const body = await r.text();
  console.log(p, r.status, Math.round(performance.now() - t0), "ms", body.slice(0, 400).replace(/\s+/g, " "));
}
