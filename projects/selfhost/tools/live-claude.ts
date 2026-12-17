// What the live engine Worker of one of the program's githosts says about Claude: which version serves, where CLAUDE_API
// points, and the names of its secrets. Never a secret's value.   node live-claude.ts [run]   (from a folder with cf)
import { execFileSync } from "node:child_process";
const worker = process.argv[3] ?? `${process.argv[2] ?? "run"}-engine`;
const cf = (...a: string[]): any => { const out = execFileSync("npx", ["cf", "workers", ...a, "--worker", worker, "--profile", "githost"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }); return JSON.parse(out.slice(out.search(/[[{]/))); };
const d = cf("deployments", "list"), newest = (Array.isArray(d) ? d : (d.deployments ?? d.result?.deployments ?? d.items))[0];
console.log(`deployed ${newest.created_on}; versions ${newest.versions.map((v: any) => `${v.version_id} ${v.percentage}%`).join(", ")}`);
for (const { version_id } of newest.versions) {
  const v = cf("versions", "get", version_id), all = JSON.stringify(v);
  const found: any[] = []; const walk = (x: any): void => { if (Array.isArray(x)) x.forEach(walk); else if (x !== null && typeof x === "object") { if (typeof x.type === "string" && typeof x.name === "string") found.push(x); Object.values(x).forEach(walk); } }; walk(v);
  for (const b of found) if (["CLAUDE_API", "AGENT_MAX_MINUTES", "CLAUDE_TOKEN_ACCOUNT"].includes(b.name) && b.type !== "secret_text") console.log(`  ${b.name} (${b.type}) = ${b.text ?? b.json ?? "?"}`);
  console.log(`  secrets, names only: ${found.filter((b) => b.type === "secret_text").map((b) => b.name).join(", ")}${found.length === 0 ? ` none found in: ${Object.keys(JSON.parse(all)).join(", ")}` : ""}`);
}
