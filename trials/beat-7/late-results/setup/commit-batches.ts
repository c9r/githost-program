// commit.ts in batches under githost's 4 MB request limit: node commit-batches.ts "<message>" <dir> <repo dir>
import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const [message = "", dir = "", into = ""] = process.argv.slice(2);
const files = readdirSync(dir).sort().map((f) => ({ f, s: statSync(join(dir, f)).size }));
const batches: string[][] = [[]];
let size = 0;
for (const { f, s } of files) {
  if (size + s > 2_500_000 && batches.at(-1)!.length > 0) { batches.push([]); size = 0; }
  batches.at(-1)!.push(`${into}/${f}=${join(dir, f)}`);
  size += s;
}
for (const [i, b] of batches.entries()) {
  const out = execFileSync("node", [join(import.meta.dirname, "commit.ts"), `${message} (${i + 1} of ${batches.length})`, ...b], { encoding: "utf8", env: process.env });
  console.log(i + 1, b.length, /committed [0-9a-f]{12}/.exec(out)?.[0] ?? out.slice(0, 300));
}
