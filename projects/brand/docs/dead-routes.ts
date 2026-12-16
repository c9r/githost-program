import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const src = ["api"].map((a) => { try { return readFileSync(`apps/${a}/src/routes.ts`, "utf8"); } catch { return ""; } }).join("\n");
const routes = [...src.matchAll(/method: "(\w+)",\s*\n\s*path: "([^"]+)"/g)].map((m) => [m[1], m[2].split("/").filter(Boolean)] as const);
const ok = (m: string, p: string[]) => routes.some(([rm, r]) => { if (rm !== m) return false; for (let i = 0; i < r.length; i++) { if (r[i].startsWith("*")) return true; if (p[i] === undefined) return false; if (!r[i].startsWith(":") && !/^[:<{…]/.test(p[i]) && r[i] !== p[i]) return false; } return r.length === p.length; });
const files = execFileSync("git", ["ls-files", "docs"], { encoding: "utf8" }).split("\n").filter((f) => f.endsWith(".md"));
for (const f of files) { const dead = new Set<string>(); let n = 0;
  for (const m of readFileSync(f, "utf8").matchAll(/\b(GET|POST|PUT|PATCH|DELETE) `?(\/api\/[^\s`?)#"'\\,;[]*)/g)) { n++; if (!ok(m[1], m[2].replace(/\.$/, "").split("/").filter(Boolean))) dead.add(m[1] + " " + m[2]); }
  if (dead.size) console.log(f, `${dead.size} of ${n}`, [...dead].slice(0, 8).join(" | ")); }
