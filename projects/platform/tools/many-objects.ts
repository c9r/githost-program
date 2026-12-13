// A repository of many objects, for engine memory by object count (plat-record, 2026-12-13;
// notebooks/engine-ceiling.md "Many objects").
//
//   node many-objects.ts <out bare repo> [commits=1000] [files per commit=500] [dirs=200]
//
// Writes a fast-import stream into `git fast-import` in a new bare repository: `commits` commits
// on main, each rewriting `files per commit` files spread over `dirs` directories of 250 files
// each, with small text that changes every time (so each is a new blob, a delta against its last
// version once repacked). Each commit also rewrites every directory it touches and the root, as git
// does. Then `git repack -adf` packs it as a client's push would send it: one pack, with deltas.
// Deterministic (a fixed LCG), so two runs make the same repository.
import { execFileSync, spawn } from "node:child_process";
import { resolve } from "node:path";

const [outArg, commitsArg, filesArg, dirsArg] = process.argv.slice(2);
if (outArg === undefined) throw new Error("usage: many-objects.ts <out bare repo> [commits] [files] [dirs]");
const out = resolve(outArg);
const COMMITS = Number(commitsArg ?? 1000);
const FILES = Number(filesArg ?? 500);
const DIRS = Number(dirsArg ?? 200);
const PER_DIR = 250;

execFileSync("git", ["init", "-q", "--bare", "-b", "main", out]);
const fi = spawn("git", ["fast-import", "--quiet"], { cwd: out, stdio: ["pipe", "inherit", "inherit"] });
let seed = 42;
const rand = (n: number): number => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed % n;
};
const write = (s: string): Promise<void> =>
  fi.stdin.write(s) ? Promise.resolve() : new Promise((r) => fi.stdin.once("drain", () => r()));

const t0 = 1_700_000_000;
for (let c = 0; c < COMMITS; c++) {
  const lines: string[] = [];
  lines.push(`commit refs/heads/main`, `committer Gen <gen@example.com> ${t0 + c * 60} +0000`);
  const msg = `change ${c}`;
  lines.push(`data ${Buffer.byteLength(msg)}`, msg);
  // Later commits on the same ref continue from the last one: fast-import keeps the branch.
  for (let f = 0; f < FILES; f++) {
    const d = rand(DIRS);
    const n = rand(PER_DIR);
    const body = `file ${d}/${n} at change ${c}\n${"x".repeat(rand(400))}\nvalue ${rand(1_000_000)}\n`;
    lines.push(`M 100644 inline d${d}/f${n}.txt`, `data ${Buffer.byteLength(body)}`, body);
  }
  lines.push("");
  await write(lines.join("\n") + "\n");
}
fi.stdin.end();
await new Promise<void>((done, fail) => fi.on("exit", (code) => (code === 0 ? done() : fail(new Error(`fast-import ${code}`)))));
execFileSync("git", ["repack", "-adfq", "--window=10", "--depth=50"], { cwd: out, stdio: "inherit" });
const count = execFileSync("git", ["count-objects", "-v"], { cwd: out, encoding: "utf8" });
process.stdout.write(count);
